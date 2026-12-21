-- Hackwijzer: beheerpagina op /admin.
-- Inloggen met e-mail en wachtwoord, daarna altijd een code uit een authenticator-app.
-- Draai dit na 001_init.sql en 002_wachtlijst.sql. Alles is nieuw; niets bestaands verandert.

create table if not exists hackwijzer.beheerders (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  wachtwoord_hash text not null,
  -- TOTP-geheim, versleuteld met ADMIN_SECRET (AES-256-GCM). Leeg tot de app is gekoppeld.
  totp_geheim text,
  totp_aan boolean not null default false,
  -- Laatst gebruikte tijdstap, zodat dezelfde code niet twee keer werkt.
  totp_laatste_stap bigint not null default 0,
  aangemaakt_op timestamptz not null default now(),
  laatst_ingelogd_op timestamptz
);

create table if not exists hackwijzer.beheer_reservecodes (
  id bigserial primary key,
  beheerder_id uuid not null references hackwijzer.beheerders(id) on delete cascade,
  code_hash text not null,
  gebruikt_op timestamptz
);
create index if not exists reservecodes_beheerder_idx on hackwijzer.beheer_reservecodes (beheerder_id);

-- stap 'wachtwoord' = wachtwoord goed, code nog niet. 'klaar' = volledig ingelogd.
create table if not exists hackwijzer.beheer_sessies (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  beheerder_id uuid not null references hackwijzer.beheerders(id) on delete cascade,
  stap text not null default 'wachtwoord' check (stap in ('wachtwoord', 'klaar')),
  foute_codes int not null default 0,
  ip_hash text,
  apparaat text,
  aangemaakt_op timestamptz not null default now(),
  laatst_gezien_op timestamptz not null default now(),
  verloopt_op timestamptz not null
);
create index if not exists sessies_beheerder_idx on hackwijzer.beheer_sessies (beheerder_id);

-- Mislukte inlogpogingen, om raden af te remmen.
create table if not exists hackwijzer.beheer_pogingen (
  id bigserial primary key,
  sleutel text not null,
  tijdstip timestamptz not null default now()
);
create index if not exists pogingen_idx on hackwijzer.beheer_pogingen (sleutel, tijdstip desc);

alter table hackwijzer.beheerders enable row level security;
alter table hackwijzer.beheer_reservecodes enable row level security;
alter table hackwijzer.beheer_sessies enable row level security;
alter table hackwijzer.beheer_pogingen enable row level security;

grant select, insert, update, delete on hackwijzer.beheerders, hackwijzer.beheer_reservecodes,
  hackwijzer.beheer_sessies, hackwijzer.beheer_pogingen to hackwijzer_app;
grant usage on all sequences in schema hackwijzer to hackwijzer_app;

do $$ begin
  create policy app_all on hackwijzer.beheerders for all to hackwijzer_app using (true) with check (true);
  create policy app_all on hackwijzer.beheer_reservecodes for all to hackwijzer_app using (true) with check (true);
  create policy app_all on hackwijzer.beheer_sessies for all to hackwijzer_app using (true) with check (true);
  create policy app_all on hackwijzer.beheer_pogingen for all to hackwijzer_app using (true) with check (true);
exception when duplicate_object then null;
end $$;

revoke all on hackwijzer.beheerders, hackwijzer.beheer_reservecodes,
  hackwijzer.beheer_sessies, hackwijzer.beheer_pogingen from anon, authenticated;
