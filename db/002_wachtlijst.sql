-- Wachtlijst voor de volledige (betaalde) check. Alleen e-mail, domein en keuze.
create table if not exists hackwijzer.wachtlijst (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  hostnaam text,
  scan_id uuid references hackwijzer.scans(id) on delete set null,
  interesse text not null default 'eenmalig' check (interesse in ('eenmalig', 'herstel', 'maandelijks')),
  ip_hash text,
  aangemaakt_op timestamptz not null default now()
);
create unique index if not exists wachtlijst_email_host_idx on hackwijzer.wachtlijst (lower(email), coalesce(hostnaam, ''));
alter table hackwijzer.wachtlijst enable row level security;
grant select, insert, update, delete on hackwijzer.wachtlijst to hackwijzer_app;
create policy app_all on hackwijzer.wachtlijst for all to hackwijzer_app using (true) with check (true);
revoke all on hackwijzer.wachtlijst from anon, authenticated;
