// De worker: haalt scans uit de wachtrij (tabel hackwijzer.scans) en voert ze uit.
// Draait als kleine webdienst zodat de website hem wakker kan maken via /wake.
import http from 'node:http';
import os from 'node:os';
import postgres from 'postgres';
import { runPassiveScan } from './scan.js';
import { UserError } from './safety.js';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error('DATABASE_URL ontbreekt'); process.exit(1); }
const PORT = Number(process.env.PORT || 8080);
const MAX_PARALLEL = Number(process.env.MAX_PARALLEL || 3);
const WORKER_ID = `${os.hostname()}-${process.pid}`;

const sql = postgres(DATABASE_URL, { max: 5, prepare: false, idle_timeout: 30, connection: { search_path: 'hackwijzer' } });

let running = 0;
let pollTimer = null;
let lastPrune = 0;

async function runOne(scan) {
  running++;
  const heartbeat = setInterval(() => {
    sql`update hackwijzer.scans set heartbeat_at = now() where id = ${scan.id}`.catch(() => {});
  }, 30_000);
  try {
    const result = await Promise.race([
      runPassiveScan(scan.hostnaam, {
        onStep: (stap) => { sql`update hackwijzer.scans set huidige_stap = ${stap}, heartbeat_at = now() where id = ${scan.id}`.catch(() => {}); },
      }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('De scan duurde te lang.')), 60_000)),
    ]);
    await sql`update hackwijzer.scans
      set status = 'klaar', cijfer = ${result.cijfer}, punten = ${result.punten},
          resultaat = ${sql.json(result)}, huidige_stap = null, klaar_op = now()
      where id = ${scan.id}`;
    console.log(`klaar ${scan.hostnaam} ${result.cijfer} (${result.punten})`);
  } catch (e) {
    const msg = e instanceof UserError ? e.message
      : /timeout|ECONNREFUSED|ENOTFOUND|EHOSTUNREACH|ECONNRESET|reageerde niet/i.test(e.message)
        ? 'De website reageerde niet. Staat hij online?' : 'Er ging iets mis tijdens de scan. Probeer het later opnieuw.';
    console.error(`mislukt ${scan.hostnaam}:`, e.message);
    await sql`update hackwijzer.scans set status = 'mislukt', fout = ${msg}, huidige_stap = null, klaar_op = now() where id = ${scan.id}`.catch(() => {});
  } finally {
    clearInterval(heartbeat);
    running--;
    schedule(0);
  }
}

async function poll() {
  pollTimer = null;
  try {
    while (running < MAX_PARALLEL) {
      const [scan] = await sql`select * from hackwijzer.claim_scan(${WORKER_ID})`;
      if (!scan) break;
      runOne(scan);
    }
    if (Date.now() - lastPrune > 3600e3) {
      lastPrune = Date.now();
      // Bewaartermijnen: scans 90 dagen, logboek 12 maanden.
      await sql`delete from hackwijzer.scans where aangemaakt_op < now() - interval '90 days'`;
      await sql`delete from hackwijzer.audit_log where tijdstip < now() - interval '12 months'`;
    }
  } catch (e) {
    console.error('poll-fout:', e.message);
  }
  schedule(3000);
}

function schedule(ms) {
  if (pollTimer) { if (ms > 0) return; clearTimeout(pollTimer); }
  pollTimer = setTimeout(poll, ms);
}

http.createServer((req, res) => {
  if (req.url === '/wake' || req.url === '/health') {
    if (req.url === '/wake') schedule(0);
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, running }));
  }
  res.writeHead(404).end();
}).listen(PORT, () => console.log(`Hackwijzer-worker luistert op ${PORT} (${WORKER_ID})`));

schedule(0);

for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => { await sql.end({ timeout: 5 }); process.exit(0); });
