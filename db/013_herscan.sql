-- Hackwijzer: gratis maandelijkse herscan. Draai dit na 009 (012 is van de betaling en mag ook later).
-- Alleen een nieuwe tabel; het bestand mag zonder gevaar twee keer draaien.
-- Zolang de tabel er niet is, tonen de site en de worker niets en doen ze niets.
create table if not exists hackwijzer.herscans (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  hostnaam text not null,
  -- 'wacht' = nog niet bevestigd, na 7 dagen weg. Afmelden verwijdert de rij.
  status text not null default 'wacht' check (status in ('wacht', 'actief')),
  -- Staat in de links om te bevestigen en af te melden. De worker zet hem in elke mail, dus een hash kan hier niet.
  token text not null unique,
  -- Ook een bericht als de volledige check te koop is (apart vinkje).
  nieuws boolean not null default false,
  laatste_cijfer text not null check (laatste_cijfer in ('A','B','C','D','E','F')),
  -- De scan die nu loopt of nog verwerkt moet worden.
  scan_id uuid references hackwijzer.scans(id) on delete set null,
  -- Lager cijfer gezien; pas na een tweede scan gaat er een mail uit.
  nakijken boolean not null default false,
  mislukt int not null default 0,
  volgende_op timestamptz,
  bevestigmails int not null default 0,
  bevestigmail_op timestamptz,
  aangemaakt_op timestamptz not null default now(),
  bevestigd_op timestamptz
);
create unique index if not exists herscans_email_host_idx on hackwijzer.herscans (lower(email), hostnaam);
create index if not exists herscans_beurt_idx on hackwijzer.herscans (volgende_op) where status = 'actief';
create index if not exists herscans_scan_idx on hackwijzer.herscans (scan_id) where scan_id is not null;

alter table hackwijzer.herscans enable row level security;
grant select, insert, update, delete on hackwijzer.herscans to hackwijzer_app;
revoke all on hackwijzer.herscans from anon, authenticated;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'hackwijzer' and tablename = 'herscans' and policyname = 'app_all') then
    create policy app_all on hackwijzer.herscans for all to hackwijzer_app using (true) with check (true);
  end if;
end $$;
