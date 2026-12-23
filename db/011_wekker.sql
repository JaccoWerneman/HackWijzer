-- Hackwijzer: wekker voor de storingscontrole. Alleen op Supabase (pg_cron en pg_net), na 010 en als de site live is.
-- Hij opent elke tien minuten een pagina van de site. De scanner kan dit niet zelf: als die stilvalt, zegt hij niets meer.
-- Uitzetten: select cron.unschedule('hackwijzer-storing'); select cron.unschedule('hackwijzer-storing-opruimen');
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

select cron.schedule('hackwijzer-storing', '*/10 * * * *',
  $$ select net.http_get(url := 'https://hackwijzer.nl/api/storing', timeout_milliseconds := 30000) $$);
-- pg_cron ruimt zijn eigen geschiedenis niet op.
select cron.schedule('hackwijzer-storing-opruimen', '17 3 * * *',
  $$ delete from cron.job_run_details where end_time < now() - interval '7 days' and jobid in (select jobid from cron.job where jobname like 'hackwijzer-%') $$);
