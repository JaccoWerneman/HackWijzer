-- Hackwijzer: bezoekers meten zonder cookies, voor het tabblad Bezoekers op /admin.
-- Draai dit na 003_beheer.sql. Alles is nieuw; niets bestaands verandert.

-- Eén rij per bekeken pagina ('pagina') of stap ('scan', 'aanmelding').
create table if not exists hackwijzer.bezoeken (
  id bigserial primary key,
  dag date not null default (now() at time zone 'Europe/Amsterdam')::date,
  tijdstip timestamptz not null default now(),
  soort text not null default 'pagina',
  -- Code die maar één dag geldig is, zie bezoek_zout. Morgen heeft dezelfde bezoeker een andere.
  bezoeker text not null,
  pad text,
  -- Alleen gevuld bij binnenkomst op de site, niet bij doorklikken.
  bron text,
  bron_soort text,
  campagne text,
  land text,
  apparaat text
);
create index if not exists bezoeken_dag_idx on hackwijzer.bezoeken (dag);
create index if not exists bezoeken_bezoeker_idx on hackwijzer.bezoeken (bezoeker);

-- Het geheim waarmee de code van vandaag wordt gemaakt. De eerste telling van een nieuwe dag gooit het oude weg,
-- en daarna is een code niet meer naar een IP-adres te herleiden.
create table if not exists hackwijzer.bezoek_zout (
  dag date primary key,
  zout text not null
);

alter table hackwijzer.bezoeken enable row level security;
alter table hackwijzer.bezoek_zout enable row level security;
grant select, insert, update, delete on hackwijzer.bezoeken, hackwijzer.bezoek_zout to hackwijzer_app;
grant usage on sequence hackwijzer.bezoeken_id_seq to hackwijzer_app;

do $$ begin
  create policy app_all on hackwijzer.bezoeken for all to hackwijzer_app using (true) with check (true);
  create policy app_all on hackwijzer.bezoek_zout for all to hackwijzer_app using (true) with check (true);
exception when duplicate_object then null;
end $$;

revoke all on hackwijzer.bezoeken, hackwijzer.bezoek_zout from anon, authenticated;
