-- Hackwijzer: betaalde checks gaan voor in de wachtrij, en de wachtlijst vraagt om een bevestiging per mail.
-- Draai dit na 013. Het bestand mag zonder gevaar twee keer draaien en verwijdert niets.
-- Zolang het niet is gedraaid, werken de site en de scanner gewoon zoals voorheen.

-- Eerst een check die een klant zelf startte (of die al een kwartier wacht), dan bezoekers, dan de automatische
-- controles en de maandelijkse herscans.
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
      order by case when type = 'diep' and (not automatisch or aangemaakt_op < now() - interval '15 minutes') then 0
                    when type = 'gratis' then 1 when type = 'diep' then 2 else 3 end, aangemaakt_op
      limit 1
      for update skip locked)
  returning s.*;
end $$;
revoke execute on function hackwijzer.claim_scan(text) from public, anon, authenticated;
grant execute on function hackwijzer.claim_scan(text) to hackwijzer_app;

-- token staat in de link om te bevestigen of af te melden. Aanmeldingen van voor dit script hebben geen token en blijven staan.
-- Wie niet bevestigt, wordt na 7 dagen gewist (worker/src/index.js).
alter table hackwijzer.wachtlijst add column if not exists token text;
alter table hackwijzer.wachtlijst add column if not exists bevestigd_op timestamptz;
alter table hackwijzer.wachtlijst add column if not exists bevestigmails int not null default 0;
alter table hackwijzer.wachtlijst add column if not exists bevestigmail_op timestamptz;
create unique index if not exists wachtlijst_token_idx on hackwijzer.wachtlijst (token);
