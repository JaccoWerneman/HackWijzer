-- Hackwijzer: testbestellingen apart, storingen voor Beheer en mislukte mails. Draai dit na 009.
-- Alleen toevoegingen; het bestand mag zonder gevaar twee keer draaien.
-- De wekker die elke tien minuten kijkt, staat apart in db/011_wekker.sql.

-- Eigen proefbestellingen tellen niet mee als omzet.
alter table hackwijzer.bestellingen add column if not exists test boolean not null default false;

-- Levensteken. 'scanner' zet de worker elke minuut, 'controle' de storingscontrole van de site.
create table if not exists hackwijzer.hartslag (
  naam text primary key,
  gezien_op timestamptz not null default now()
);
-- De scanner begint op nu, zodat er geen vals alarm komt voordat de nieuwe versie draait.
insert into hackwijzer.hartslag (naam, gezien_op) values ('scanner', now()), ('controle', now() - interval '1 hour') on conflict do nothing;

-- Eén rij per storing. Per sleutel staat er hooguit één tegelijk open.
create table if not exists hackwijzer.storingen (
  id uuid primary key default gen_random_uuid(),
  sleutel text not null,
  titel text not null,
  uitleg text not null,
  begonnen_op timestamptz not null default now(),
  opgelost_op timestamptz,
  gemaild_op timestamptz,
  herstel_gemaild_op timestamptz
);
create unique index if not exists storingen_open_idx on hackwijzer.storingen (sleutel) where opgelost_op is null;
create index if not exists storingen_begonnen_idx on hackwijzer.storingen (begonnen_op desc);

-- Mails die niet weg wilden ('versturen') of niet aankwamen ('bezorging', gemeld door Resend). Na 30 dagen weg.
create table if not exists hackwijzer.mail_fouten (
  id bigserial primary key,
  soort text not null check (soort in ('versturen', 'bezorging')),
  aan text not null,
  reden text not null,
  -- Kenmerk van Resend, zodat dezelfde melding nooit twee keer telt.
  ref text unique,
  tijdstip timestamptz not null default now()
);
create index if not exists mail_fouten_tijd_idx on hackwijzer.mail_fouten (tijdstip desc);

do $$
declare t text;
begin
  foreach t in array array['hartslag','storingen','mail_fouten'] loop
    execute format('alter table hackwijzer.%I enable row level security', t);
    execute format('grant select, insert, update, delete on hackwijzer.%I to hackwijzer_app', t);
    execute format('revoke all on hackwijzer.%I from anon, authenticated', t);
    if not exists (select 1 from pg_policies where schemaname = 'hackwijzer' and tablename = t and policyname = 'app_all') then
      execute format('create policy app_all on hackwijzer.%I for all to hackwijzer_app using (true) with check (true)', t);
    end if;
  end loop;
end $$;
grant usage on all sequences in schema hackwijzer to hackwijzer_app;
