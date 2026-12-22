-- Hackwijzer: klantaccounts, bestellingen, abonnementen en de volledige check.
-- Draai dit na 001 t/m 003. Alles is nieuw, behalve drie extra kolommen op scans (leeg toegestaan).
-- Het bestand mag zonder gevaar twee keer draaien.

create table if not exists hackwijzer.klanten (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  meldingen boolean not null default true,
  aangemaakt_op timestamptz not null default now(),
  laatst_ingelogd_op timestamptz
);
create unique index if not exists klanten_email_idx on hackwijzer.klanten (lower(email));

-- Inloglink per mail: eenmalig, kort geldig, alleen de hash bewaren we.
create table if not exists hackwijzer.klant_inloglinks (
  token_hash text primary key,
  klant_id uuid not null references hackwijzer.klanten(id) on delete cascade,
  verloopt_op timestamptz not null,
  aangemaakt_op timestamptz not null default now()
);
create index if not exists inloglinks_klant_idx on hackwijzer.klant_inloglinks (klant_id, aangemaakt_op desc);

create table if not exists hackwijzer.klant_sessies (
  token_hash text primary key,
  klant_id uuid not null references hackwijzer.klanten(id) on delete cascade,
  apparaat text,
  aangemaakt_op timestamptz not null default now(),
  laatst_gezien_op timestamptz not null default now(),
  verloopt_op timestamptz not null
);
create index if not exists klant_sessies_idx on hackwijzer.klant_sessies (klant_id);

-- Een website in een account. bewijs_code is per klant anders, zodat niemand meelift op andermans bewijs.
create table if not exists hackwijzer.websites (
  id uuid primary key default gen_random_uuid(),
  klant_id uuid not null references hackwijzer.klanten(id) on delete cascade,
  hostnaam text not null,
  bewijs_code text not null,
  bewijs_status text not null default 'open' check (bewijs_status in ('open', 'controleren', 'goed', 'mislukt')),
  bewijs_methode text,
  bewijs_melding text,
  bewezen_op timestamptz,
  aangemaakt_op timestamptz not null default now(),
  unique (klant_id, hostnaam)
);
create index if not exists websites_controleren_idx on hackwijzer.websites (id) where bewijs_status = 'controleren';

create table if not exists hackwijzer.bestellingen (
  id uuid primary key default gen_random_uuid(),
  nummer bigint generated always as identity (start with 1001),
  klant_id uuid references hackwijzer.klanten(id) on delete set null,
  website_id uuid references hackwijzer.websites(id) on delete set null,
  hostnaam text not null,
  product text not null check (product in ('eenmalig', 'maand', 'jaar')),
  bedrag_cent int not null check (bedrag_cent >= 0),
  status text not null default 'open' check (status in ('open', 'betaald', 'geannuleerd', 'terugbetaald')),
  -- Kenmerk van de betaalprovider; uniek, zodat dezelfde betaling nooit twee keer telt.
  betaal_ref text unique,
  aangemaakt_op timestamptz not null default now(),
  betaald_op timestamptz,
  -- Tot wanneer de klant opnieuw mag controleren. Bij eenmalig gaat dit lopen vanaf de eerste check.
  toegang_tot timestamptz,
  herroepen_op timestamptz
);
create index if not exists bestellingen_website_idx on hackwijzer.bestellingen (website_id, status);

create table if not exists hackwijzer.abonnementen (
  id uuid primary key default gen_random_uuid(),
  klant_id uuid not null references hackwijzer.klanten(id) on delete cascade,
  website_id uuid not null references hackwijzer.websites(id) on delete cascade,
  bestelling_id uuid references hackwijzer.bestellingen(id) on delete set null,
  product text not null check (product in ('maand', 'jaar')),
  elke_dagen int not null check (elke_dagen between 1 and 60),
  status text not null default 'actief' check (status in ('actief', 'opgezegd', 'gestopt')),
  loopt_tot timestamptz not null,
  volgende_check_op timestamptz not null default now(),
  aangemaakt_op timestamptz not null default now(),
  opgezegd_op timestamptz
);
-- Hooguit één lopend abonnement per website.
create unique index if not exists abonnementen_lopend_idx on hackwijzer.abonnementen (website_id) where status in ('actief', 'opgezegd');

-- Afgevinkte punten uit het stappenplan.
create table if not exists hackwijzer.taken (
  website_id uuid not null references hackwijzer.websites(id) on delete cascade,
  sleutel text not null,
  gedaan_op timestamptz not null default now(),
  primary key (website_id, sleutel)
);

alter table hackwijzer.scans add column if not exists website_id uuid references hackwijzer.websites(id) on delete cascade;
alter table hackwijzer.scans add column if not exists automatisch boolean not null default false;
alter table hackwijzer.scans add column if not exists gemaild_op timestamptz;
create index if not exists scans_website_idx on hackwijzer.scans (website_id, aangemaakt_op desc) where website_id is not null;
-- Nooit twee volledige checks tegelijk voor dezelfde website.
create unique index if not exists scans_website_lopend_idx on hackwijzer.scans (website_id) where website_id is not null and status in ('wacht', 'bezig');

do $$
declare t text;
begin
  foreach t in array array['klanten','klant_inloglinks','klant_sessies','websites','bestellingen','abonnementen','taken'] loop
    execute format('alter table hackwijzer.%I enable row level security', t);
    execute format('grant select, insert, update, delete on hackwijzer.%I to hackwijzer_app', t);
    execute format('revoke all on hackwijzer.%I from anon, authenticated', t);
    if not exists (select 1 from pg_policies where schemaname = 'hackwijzer' and tablename = t and policyname = 'app_all') then
      execute format('create policy app_all on hackwijzer.%I for all to hackwijzer_app using (true) with check (true)', t);
    end if;
  end loop;
end $$;
grant usage on all sequences in schema hackwijzer to hackwijzer_app;
