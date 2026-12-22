-- Hackwijzer: waarschuwingen bij lopende bewaking (nieuw lek, certificaat, domeinnaam, offline)
-- en de huisstijl van webbouwers voor het klantrapport. Draai dit na 006.
-- Alles is nieuw; het bestand mag zonder gevaar twee keer draaien.

-- Stand per bewaakte website. De worker vult dit.
create table if not exists hackwijzer.bewaking (
  website_id uuid primary key references hackwijzer.websites(id) on delete cascade,
  online boolean,
  fouten int not null default 0,
  stuk_sinds timestamptz,
  online_gezien_op timestamptz,
  volgende_online_op timestamptz not null default now(),
  volgende_dag_op timestamptz not null default now(),
  cert_tot timestamptz,
  domein_tot timestamptz,
  domein_status text not null default 'onbekend' check (domein_status in ('onbekend', 'geen-datum', 'goed', 'opgezegd')),
  lekken_op timestamptz
);
create index if not exists bewaking_online_idx on hackwijzer.bewaking (volgende_online_op);

-- Eén rij per gebeurtenis. De sleutel zorgt dat niemand twee keer dezelfde mail krijgt.
create table if not exists hackwijzer.meldingen (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null references hackwijzer.websites(id) on delete cascade,
  soort text not null check (soort in ('lek', 'certificaat', 'domein', 'offline')),
  sleutel text not null,
  titel text not null,
  detail jsonb not null default '{}'::jsonb,
  aangemaakt_op timestamptz not null default now(),
  opgelost_op timestamptz,
  gemaild_op timestamptz,
  herstel_gemaild_op timestamptz,
  unique (website_id, sleutel)
);
create index if not exists meldingen_mail_idx on hackwijzer.meldingen (aangemaakt_op) where gemaild_op is null and opgelost_op is null;

-- Voorkeuren en huisstijl. Geen rij betekent: waarschuwingen aan, geen webbouwer.
create table if not exists hackwijzer.klant_instellingen (
  klant_id uuid primary key references hackwijzer.klanten(id) on delete cascade,
  waarschuwingen boolean not null default true,
  bureau boolean not null default false,
  bureau_naam text,
  bureau_contact text,
  logo bytea check (octet_length(logo) <= 409600),
  logo_type text check (logo_type in ('image/png', 'image/jpeg', 'image/webp')),
  bijgewerkt_op timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['bewaking','meldingen','klant_instellingen'] loop
    execute format('alter table hackwijzer.%I enable row level security', t);
    execute format('grant select, insert, update, delete on hackwijzer.%I to hackwijzer_app', t);
    execute format('revoke all on hackwijzer.%I from anon, authenticated', t);
    if not exists (select 1 from pg_policies where schemaname = 'hackwijzer' and tablename = t and policyname = 'app_all') then
      execute format('create policy app_all on hackwijzer.%I for all to hackwijzer_app using (true) with check (true)', t);
    end if;
  end loop;
end $$;
