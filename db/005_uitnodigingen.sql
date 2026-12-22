-- Hackwijzer: extra beheerders uitnodigen met een eenmalige link.
-- Draai dit na 003_beheer.sql. Alleen een nieuwe tabel.

create table if not exists hackwijzer.beheer_uitnodigingen (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  naam text,
  gemaakt_door uuid references hackwijzer.beheerders(id) on delete set null,
  aangemaakt_op timestamptz not null default now(),
  verloopt_op timestamptz not null,
  gebruikt_op timestamptz,
  beheerder_id uuid references hackwijzer.beheerders(id) on delete set null
);

alter table hackwijzer.beheer_uitnodigingen enable row level security;
grant select, insert, update, delete on hackwijzer.beheer_uitnodigingen to hackwijzer_app;

do $$ begin
  create policy app_all on hackwijzer.beheer_uitnodigingen for all to hackwijzer_app using (true) with check (true);
exception when duplicate_object then null;
end $$;

revoke all on hackwijzer.beheer_uitnodigingen from anon, authenticated;
