-- Hackwijzer v1: gratis passieve scan.
-- Alles staat in een eigen schema "hackwijzer" met een eigen databasegebruiker,
-- zodat het los staat van andere apps en later makkelijk te verhuizen is.

create schema if not exists hackwijzer;

create table if not exists hackwijzer.scans (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'gratis' check (type in ('gratis', 'diep', 'herscan')),
  hostnaam text not null,
  aanvrager_ip_hash text,
  status text not null default 'wacht' check (status in ('wacht', 'bezig', 'klaar', 'mislukt', 'geannuleerd')),
  huidige_stap text,
  pogingen int not null default 0,
  heartbeat_at timestamptz,
  worker_id text,
  cijfer text check (cijfer in ('A','B','C','D','E','F')),
  punten int,
  resultaat jsonb,
  fout text,
  aangemaakt_op timestamptz not null default now(),
  gestart_op timestamptz,
  klaar_op timestamptz
);
create index if not exists scans_wacht_idx on hackwijzer.scans (aangemaakt_op) where status = 'wacht';
create index if not exists scans_host_idx on hackwijzer.scans (hostnaam, aangemaakt_op desc);
create index if not exists scans_ip_idx on hackwijzer.scans (aanvrager_ip_hash, aangemaakt_op desc);

create table if not exists hackwijzer.blocklist (
  hostnaam text primary key,
  reden text,
  toegevoegd_op timestamptz not null default now()
);

create table if not exists hackwijzer.audit_log (
  id bigserial primary key,
  actor text,
  actie text not null,
  doel text,
  ip_hash text,
  tijdstip timestamptz not null default now()
);

-- Pakt de oudste wachtende taak, zodat twee workers nooit dezelfde scan doen.
-- Zet ook vastgelopen taken (geen levensteken in 5 minuten) terug of op mislukt.
alter table hackwijzer.scans enable row level security;
alter table hackwijzer.blocklist enable row level security;
alter table hackwijzer.audit_log enable row level security;

create or replace function hackwijzer.claim_scan(p_worker text)
returns setof hackwijzer.scans
language plpgsql set search_path = hackwijzer, pg_temp as $$
begin
  update hackwijzer.scans
     set status = case when pogingen >= 2 then 'mislukt' else 'wacht' end,
         fout = case when pogingen >= 2 then 'De scan liep vast. Probeer het later opnieuw.' else fout end
   where status = 'bezig' and heartbeat_at < now() - interval '5 minutes';

  return query
  update hackwijzer.scans s
     set status = 'bezig', worker_id = p_worker, pogingen = s.pogingen + 1,
         heartbeat_at = now(), gestart_op = now(), huidige_stap = 'Starten'
   where s.id = (
     select id from hackwijzer.scans
      where status = 'wacht'
      order by (type = 'gratis') desc, aangemaakt_op
      limit 1
      for update skip locked)
  returning s.*;
end $$;

-- Eigen databasegebruiker voor Hackwijzer, alleen met rechten op dit schema.
-- Wachtwoord wordt los ingesteld (zie README), nooit in git.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'hackwijzer_app') then
    create role hackwijzer_app login noinherit;
  end if;
end $$;
grant usage on schema hackwijzer to hackwijzer_app;
grant select, insert, update, delete on all tables in schema hackwijzer to hackwijzer_app;
grant usage on all sequences in schema hackwijzer to hackwijzer_app;
grant execute on function hackwijzer.claim_scan(text) to hackwijzer_app;
alter role hackwijzer_app set search_path = hackwijzer;

-- RLS staat aan; alleen de eigen app-rol mag alles in dit schema.
create policy app_all on hackwijzer.scans for all to hackwijzer_app using (true) with check (true);
create policy app_all on hackwijzer.blocklist for all to hackwijzer_app using (true) with check (true);
create policy app_all on hackwijzer.audit_log for all to hackwijzer_app using (true) with check (true);

-- De openbare Supabase-API (anon/authenticated) mag hier niets.
revoke all on schema hackwijzer from anon, authenticated;
revoke all on all tables in schema hackwijzer from anon, authenticated;
revoke execute on function hackwijzer.claim_scan(text) from public, anon, authenticated;
