-- Hackwijzer: betalen via Mollie. Draai dit vóór de nieuwe versie van site en worker live gaat. Mag ook na 015.
-- Alleen toevoegingen; het bestand mag zonder gevaar twee keer draaien.

-- mollie_betaling = de laatst gestarte betaling van een open bestelling. betaal_ref blijft het kenmerk van de geslaagde betaling.
-- mollie_klant = alleen bij bewaking per maand; daar hangt de machtiging aan. Per bestelling een nieuwe.
-- mollie_modus = met welke sleutel ('test' of 'live') dat is gebeurd. De twee kennen elkaars betalingen niet.
-- verlenging_van = bij een volgende maand: de bestelling waar het abonnement mee begon.
alter table hackwijzer.bestellingen add column if not exists mollie_betaling text;
alter table hackwijzer.bestellingen add column if not exists mollie_klant text;
alter table hackwijzer.bestellingen add column if not exists mollie_modus text check (mollie_modus in ('test', 'live'));
alter table hackwijzer.bestellingen add column if not exists verlenging_van uuid references hackwijzer.bestellingen(id) on delete set null;

-- Alleen bij automatische incasso. loopt_tot ligt dan iets later, omdat een afschrijving een paar dagen onderweg is.
alter table hackwijzer.abonnementen add column if not exists betaald_tot timestamptz;

-- Lopende incasso's bij Mollie. Bewust zonder verwijzing naar andere tabellen: verwijdert een klant zijn account,
-- dan moeten we hier nog kunnen zien wat er bij Mollie gestopt moet worden.
create table if not exists hackwijzer.incassos (
  id text primary key,
  bestelling_id uuid not null unique,
  mollie_klant text not null,
  modus text not null check (modus in ('test', 'live')),
  aangemaakt_op timestamptz not null default now(),
  gestopt_op timestamptz,
  mislukt_gemaild_op timestamptz
);

alter table hackwijzer.incassos enable row level security;
grant select, insert, update, delete on hackwijzer.incassos to hackwijzer_app;
revoke all on hackwijzer.incassos from anon, authenticated;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'hackwijzer' and tablename = 'incassos' and policyname = 'app_all') then
    create policy app_all on hackwijzer.incassos for all to hackwijzer_app using (true) with check (true);
  end if;
end $$;
