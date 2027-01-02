// De worker: haalt scans uit de wachtrij (tabel hackwijzer.scans) en voert ze uit.
// Draait als kleine webdienst zodat de website hem wakker kan maken via /wake.
import http from 'node:http';
import os from 'node:os';
import postgres from 'postgres';
import { inDraad } from './draad.js';
import { bewakingsronde } from './bewaking.js';
import { geblokkeerd } from './blokkade.js';
import { herscanRonde, ruimHerscansOp } from './herscan.js';
import { BEWIJS_WEG, bewijsGoed, bewijsWegBijCheck, loopBewijzenNa, mailBewijs, planChecks, schuifNaEersteCheck, verwerkChecks } from './klantwerk.js';
import { bijMailfout, bijVerzonden, checkMail, stuurMail } from './mail.js';
import { UserError } from './safety.js';
import { tel, waarschuwVerbruik } from './verbruik.js';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error('DATABASE_URL ontbreekt'); process.exit(1); }
const PORT = Number(process.env.PORT || 8080);
const MAX_PARALLEL = Number(process.env.MAX_PARALLEL || 3);
// Alles wat een vreemde site leest, gaat door een aparte draad met een harde tijdgrens (draad.js).
const controleerBewijs = (host, code, signal) => inDraad('bewijs', { host, code }, { maxMs: 60_000, signal });
const WORKER_ID = `${os.hostname()}-${process.pid}`;

const sql = postgres(DATABASE_URL, { max: 5, prepare: false, idle_timeout: 30, connection: { search_path: 'hackwijzer' } });

// Mislukte mails en een levensteken, voor de storingscontrole van de site (web/lib/storing.ts).
// Zolang db/010_storing.sql niet is gedraaid, gebeurt er niets.
bijMailfout((aan, reden) => sql`insert into hackwijzer.mail_fouten (soort, aan, reden) select 'versturen', ${aan.toLowerCase()}, ${reden}
  where not exists (select 1 from hackwijzer.mail_fouten where soort = 'versturen' and aan = ${aan.toLowerCase()} and tijdstip > now() - interval '10 minutes')`);
let laatsteHartslag = 0;
async function hartslag() {
  if (Date.now() - laatsteHartslag < 60_000) return;
  laatsteHartslag = Date.now();
  await sql`insert into hackwijzer.hartslag (naam, gezien_op) values ('scanner', now()) on conflict (naam) do update set gezien_op = now()`.catch(() => {});
}
bijVerzonden(() => tel(sql, 'mail'));

let running = 0;
let pollTimer = null;
let lastPrune = 0;

// Vlak voor de volledige check kijken we altijd opnieuw of het bewijs er nog staat.
async function volledigeCheck(scan, onStep, signal) {
  onStep('Bewijs controleren dat de site van jou is');
  const [w] = await sql`select w.*, ${geblokkeerd(sql, sql`w.hostnaam`)} as geblokkeerd
    from hackwijzer.websites w where w.id = ${scan.website_id} and w.hostnaam = ${scan.hostnaam}`;
  if (!w) throw new UserError('Deze website staat niet meer in een account.');
  if (w.geblokkeerd) throw new UserError('Deze website staat op de lijst met sites die we niet scannen.');
  // Methode 'beheer': eigen website van Hackwijzer, met de hand bevestigd in de database. Voor klanten bestaat deze weg niet:
  // de site en de worker zetten deze waarde zelf nooit, en een klik op "Controleer" wist hem weer.
  const eigen = w.bewijs_status === 'goed' && w.bewijs_methode === 'beheer';
  const b = eigen ? { ok: true, methode: 'beheer' } : await controleerBewijs(w.hostnaam, w.bewijs_code, signal);
  if (!b.ok) {
    if (!b.onzeker) await bewijsWegBijCheck(sql, w.id, b.melding);
    throw new UserError(b.onzeker ? b.melding : BEWIJS_WEG);
  }
  await bewijsGoed(sql, w.id, b.methode);
  const [vorige] = await sql`select resultaat from hackwijzer.scans
    where website_id = ${w.id} and type = 'diep' and status = 'klaar' and id <> ${scan.id} order by aangemaakt_op desc limit 1`;
  return inDraad('diep', { host: scan.hostnaam, vorige: vorige?.resultaat ?? null }, { maxMs: 8 * 60_000, onStep, signal });
}

async function gratisCheck(scan, onStep, signal) {
  const [{ dicht }] = await sql`select ${geblokkeerd(sql, scan.hostnaam)} as dicht`;
  if (dicht) throw new UserError('De eigenaar van deze website heeft gevraagd om niet gescand te worden.');
  return inDraad('gratis', scan.hostnaam, { maxMs: 60_000, onStep, signal });
}

async function mailUitslag(scan, result) {
  const [k] = await sql`select k.email, k.meldingen from hackwijzer.klanten k join hackwijzer.websites w on w.klant_id = k.id where w.id = ${scan.website_id}`;
  if (!k || (scan.automatisch && !k.meldingen)) return;
  const m = checkMail({ hostnaam: scan.hostnaam, websiteId: scan.website_id, cijfer: result.cijfer, w: result.wijzigingen, automatisch: scan.automatisch });
  if (await stuurMail({ aan: k.email, ...m })) await sql`update hackwijzer.scans set gemaild_op = now() where id = ${scan.id}`;
}

async function runOne(scan) {
  running++;
  const diep = scan.type === 'diep';
  // Zolang de scan van ons is. Annuleert Beheer hem, dan stoppen we en schrijven we er niets meer overheen.
  const vanOns = sql`id = ${scan.id} and status = 'bezig' and worker_id = ${WORKER_ID}`;
  const stop = new AbortController();
  const bijwerken = (stap) => sql`update hackwijzer.scans set heartbeat_at = now(), huidige_stap = coalesce(${stap}, huidige_stap) where ${vanOns} returning id`
    .then((r) => { if (!r.length) stop.abort(); }, () => {});
  const heartbeat = setInterval(() => bijwerken(null), 30_000);
  try {
    const result = await (diep ? volledigeCheck : gratisCheck)(scan, bijwerken, stop.signal);
    if (result.meta.beperkt) {
      // De site laat ons niet binnen. Geen cijfer, wel een beperkt rapport. De status blijft 'mislukt', zodat zo'n scan
      // nergens als uitslag telt: niet voor de badge, de herscan of een voor-en-na.
      console.log(`beperkt ${scan.hostnaam}`);
      await sql`update hackwijzer.scans set status = 'mislukt', fout = ${result.meta.beperkt}, resultaat = ${sql.json(result)},
        huidige_stap = null, klaar_op = now() where ${vanOns}`;
      return;
    }
    const [af] = await sql`update hackwijzer.scans
      set status = 'klaar', cijfer = ${result.cijfer}, punten = ${result.punten},
          resultaat = ${sql.json(result)}, huidige_stap = null, klaar_op = now()
      where ${vanOns} returning id`;
    if (!af) { console.log(`geannuleerd ${scan.hostnaam}`); return; }
    console.log(`klaar ${scan.hostnaam} ${scan.type} ${result.cijfer} (${result.punten})`);
    if (diep) await schuifNaEersteCheck(sql, scan).catch((e) => console.error('schuiven:', e.message));
    if (diep) await mailUitslag(scan, result).catch((e) => console.error('mail:', e.message));
  } catch (e) {
    const msg = e instanceof UserError ? e.message
      : /duurde te lang/.test(e.message) ? 'De website reageerde zo traag dat we de scan hebben gestopt. Probeer het later opnieuw.'
      : /timeout|ECONNREFUSED|ENOTFOUND|EHOSTUNREACH|ECONNRESET|reageerde niet/i.test(e.message)
        ? 'De website reageerde niet. Staat hij online?' : 'Er ging iets mis tijdens de scan. Probeer het later opnieuw.';
    console.error(`mislukt ${scan.hostnaam}:`, e.message);
    await sql`update hackwijzer.scans set status = 'mislukt', fout = ${msg}, huidige_stap = null, klaar_op = now() where ${vanOns}`.catch(() => {});
  } finally {
    clearInterval(heartbeat);
    running--;
    schedule(0);
  }
}

// Bewijs van eigendom nalopen voor klanten die op "Controleer" klikten. Los van de wachtrij, zodat een trage site niemand ophoudt.
let bewijsBezig = false;
async function controleerBewijzen() {
  if (bewijsBezig) return;
  bewijsBezig = true;
  try {
    await loopBewijzenNa(sql, (w) => controleerBewijs(w.hostnaam, w.bewijs_code)
      .catch((e) => ({ ok: false, onzeker: true, melding: e instanceof UserError ? e.message : 'Er ging iets mis bij het controleren.' })));
    await mailBewijs(sql);
  } finally { bewijsBezig = false; }
}

// Zijn de tabellen uit db/006_klanten.sql er al? Zo kan de worker eerder live dan de database.
let klantTabellen = false;
async function klantWerk() {
  if (!klantTabellen) {
    const [r] = await sql`select to_regclass('hackwijzer.abonnementen') is not null as er`;
    if (!r.er) return;
    klantTabellen = true;
  }
  controleerBewijzen().catch((e) => console.error('bewijs:', e.message));
  await verwerkChecks(sql);
  await planChecks(sql);
}

// Bewaking loopt los van de scans, zodat een trage website niemand ophoudt.
let bewakingBezig = false, laatsteRonde = 0, bewaakt = 0, verbruikOp = 0;
async function bewaking() {
  if (bewakingBezig || Date.now() - laatsteRonde < 30_000) return;
  bewakingBezig = true;
  laatsteRonde = Date.now();
  try { bewaakt = await bewakingsronde(sql); } catch (e) { console.error('bewaking:', e.message); } finally { bewakingBezig = false; }
  if (Date.now() - verbruikOp > 10 * 60_000) {
    verbruikOp = Date.now();
    await waarschuwVerbruik(sql).catch((e) => console.error('verbruik:', e.message));
  }
}

// Een gratis dienst bij Render valt na 15 minuten zonder bezoek in slaap, en dan ziet niemand dat een site
// offline gaat. Zolang er websites bewaakt worden, houden we onszelf wakker. Zonder klanten slaapt hij gewoon.
if (process.env.RENDER_EXTERNAL_URL) {
  setInterval(() => { if (bewaakt > 0) fetch(`${process.env.RENDER_EXTERNAL_URL}/health`, { signal: AbortSignal.timeout(10000) }).catch(() => {}); }, 10 * 60_000).unref();
}

// Er loopt nooit meer dan één ronde tegelijk. Komt er tussendoor een seintje, dan volgt er meteen nog één.
let bezig = false, nogEens = false;
async function poll() {
  pollTimer = null;
  bezig = true;
  nogEens = false;
  try {
    await hartslag();
    await klantWerk().catch((e) => console.error('klantwerk:', e.message));
    bewaking();
    herscanRonde(sql).catch((e) => console.error('herscan:', e.message));
    while (running < MAX_PARALLEL) {
      const [scan] = await sql`select * from hackwijzer.claim_scan(${WORKER_ID})`;
      if (!scan) break;
      runOne(scan);
    }
    if (Date.now() - lastPrune > 3600e3) {
      lastPrune = Date.now();
      // Bewaartermijnen: gratis scans 90 dagen, volledige checks 2 jaar, logboek en wachtlijst 12 maanden.
      await sql`delete from hackwijzer.scans where aangemaakt_op < now() - interval '90 days' and type <> 'diep'`;
      await sql`delete from hackwijzer.scans where aangemaakt_op < now() - interval '2 years'`;
      await sql`delete from hackwijzer.audit_log where tijdstip < now() - interval '12 months'`;
      await sql`delete from hackwijzer.wachtlijst where aangemaakt_op < now() - interval '12 months'`;
      // Aanmeldingen die niemand bevestigde. Zonder db/014_wachtlijst_en_volgorde.sql is die kolom er nog niet.
      const [k] = await sql`select 1 from information_schema.columns where table_schema = 'hackwijzer' and table_name = 'wachtlijst' and column_name = 'bevestigmail_op'`;
      if (k) await sql`delete from hackwijzer.wachtlijst where token is not null and bevestigd_op is null and aangemaakt_op < now() - interval '7 days'`;
      await ruimHerscansOp(sql);
      if (klantTabellen) {
        await sql`delete from hackwijzer.meldingen where opgelost_op < now() - interval '1 year'`;
        await sql`delete from hackwijzer.klant_inloglinks where verloopt_op < now() - interval '1 day'`;
        await sql`delete from hackwijzer.klant_sessies where verloopt_op < now()`;
        // Nooit betaalde bestellingen ruimen we na 30 dagen op, met het account als daar verder niets in zit.
        await sql`delete from hackwijzer.bestellingen where status = 'open' and aangemaakt_op < now() - interval '30 days'`;
        await sql`delete from hackwijzer.klanten k where k.laatst_ingelogd_op is null and k.aangemaakt_op < now() - interval '30 days'
          and not exists (select 1 from hackwijzer.bestellingen b where b.klant_id = k.id)`;
      }
    }
  } catch (e) {
    console.error('poll-fout:', e.message);
  }
  bezig = false;
  schedule(nogEens ? 0 : 3000);
}

function schedule(ms) {
  if (bezig) { nogEens ||= ms === 0; return; }
  if (pollTimer) { if (ms > 0) return; clearTimeout(pollTimer); }
  pollTimer = setTimeout(poll, ms);
}

let laatstGewekt = 0; // /wake is openbaar, dus hooguit één keer per seconde
http.createServer((req, res) => {
  if (req.url === '/wake' || req.url === '/health') {
    if (req.url === '/wake' && Date.now() - laatstGewekt > 1000) { laatstGewekt = Date.now(); schedule(0); }
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, running }));
  }
  res.writeHead(404).end();
}).listen(PORT, () => console.log(`Hackwijzer-worker luistert op ${PORT} (${WORKER_ID})`));

schedule(0);

for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => { await sql.end({ timeout: 5 }); process.exit(0); });
