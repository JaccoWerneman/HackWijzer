import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';

// De scanner gebruikt alleen poort 80 en 443. Mag dat hier niet, dan slaan we de test over.
const luister = (s, poort) => new Promise((ok) => { s.once('error', () => ok(false)); s.listen(poort, '127.0.0.1', () => ok(true)); });

test('een site die ons weigert geeft een beperkt rapport zonder cijfer', async (t) => {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'hw-'));
  try {
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '90', '-subj', '/CN=localhost', '-keyout', `${map}/k`, '-out', `${map}/c`], { stdio: 'ignore' });
  } catch { return t.skip('openssl ontbreekt'); }
  let status = 403;
  const doe = (req, res) => { res.writeHead(status, { 'content-type': 'text/html' }); res.end('<h1>Nee</h1>'); };
  const a = http.createServer(doe), b = https.createServer({ key: fs.readFileSync(`${map}/k`), cert: fs.readFileSync(`${map}/c`) }, doe);
  t.after(() => { a.close(); b.close(); fs.rmSync(map, { recursive: true }); delete process.env.SCANNER_DEV_SKIP_DNS; });
  if (!(await luister(a, 80)) || !(await luister(b, 443))) return t.skip('poort 80 of 443 niet vrij');
  process.env.SCANNER_DEV_SKIP_DNS = '1';
  const { runPassiveScan, verzamelBasis } = await import('../src/scan.js');

  const r = await runPassiveScan('localhost');
  assert.equal(r.cijfer, null);
  assert.equal(r.punten, null);
  assert.match(r.meta.beperkt, /houdt onze scanner tegen \(code 403\)/);
  const sleutels = r.findings.map((f) => f.sleutel);
  assert.ok(sleutels.some((s) => s.startsWith('tls.')), sleutels.join());
  // Niets over de pagina zelf, en geen verwijt dat door de firewall kan komen.
  assert.deepEqual(sleutels.filter((s) => /^(header|hsts|cookies|software|inhoud|redirect\.geen|https\.geen|www|securitytxt)/.test(s)), []);
  assert.ok(r.meta.niet_gemeten.includes('redirect.geen'));

  // De volledige check geeft hier een foutmelding, en een storing van de site zelf ook.
  await assert.rejects(verzamelBasis('localhost'), /houdt onze scanner tegen/);
  status = 503;
  await assert.rejects(runPassiveScan('localhost'), /foutmelding \(503\)/);
});
