-- Hackwijzer: bijhouden hoeveel we van gratis diensten gebruiken, voor het tabblad Verbruik op /admin.
-- Draai dit na 008 en vóór de nieuwe worker: zonder deze tabel stelt die geen vragen aan Google.
-- Alles is nieuw; het bestand mag zonder gevaar twee keer draaien.

-- Eén rij per dag per dienst ('google' of 'mail'). De dag loopt in UTC, net als de daglimiet van Resend.
create table if not exists hackwijzer.verbruik (
  dag date not null default (now() at time zone 'UTC')::date,
  dienst text not null,
  aantal int not null default 0,
  primary key (dag, dienst)
);

-- Welke waarschuwing is al gemaild? Bijvoorbeeld 'google:2026-12:90'.
create table if not exists hackwijzer.verbruik_meldingen (
  sleutel text primary key,
  gemaild_op timestamptz not null default now()
);

alter table hackwijzer.verbruik enable row level security;
alter table hackwijzer.verbruik_meldingen enable row level security;
grant select, insert, update, delete on hackwijzer.verbruik, hackwijzer.verbruik_meldingen to hackwijzer_app;

do $$ begin
  create policy app_all on hackwijzer.verbruik for all to hackwijzer_app using (true) with check (true);
exception when duplicate_object then null;
end $$;
do $$ begin
  create policy app_all on hackwijzer.verbruik_meldingen for all to hackwijzer_app using (true) with check (true);
exception when duplicate_object then null;
end $$;

revoke all on hackwijzer.verbruik, hackwijzer.verbruik_meldingen from anon, authenticated;
