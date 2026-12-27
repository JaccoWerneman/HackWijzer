// Bestellen, verlengen en ongedaan maken. Draait alleen met TEST_DATABASE_URL: een lege Postgres waarin db/*.sql is gedraaid.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
delete process.env.RESEND_API_KEY; // nooit echte mail
delete process.env.WORKER_URL;
let W, sql, klant, website;
const EMAIL = 'jan@winkel.test', HOST = 'winkel.test';
const schoon = async () => { await sql`delete from hackwijzer.bestellingen where hostnaam = ${HOST}`; await sql`delete from hackwijzer.klanten where email = ${EMAIL}`; };

before(async () => {
  if (!URL_DB) return;
  process.env.DATABASE_URL = URL_DB;
  W = await import('../lib/klant/winkel.ts');
  sql = (await import('../lib/db.ts')).db();
});
after(async () => { if (sql) { await schoon(); await sql.end(); } });
beforeEach(async () => {
  if (!sql) return;
  await schoon();
  klant = await W.klantVoor(EMAIL);
  website = await W.websiteVoor(klant, HOST);
  await sql`update hackwijzer.websites set bewijs_status = 'goed' where id = ${website}`;
});

const koop = async (product) => { const b = await W.maakBestelling(klant, HOST, product); assert.equal(await W.activeerBestelling(b.id, `ref-${b.id}`), true); return b; };
const stand = async () => {
  const [a] = await sql`select product, status, proef, elke_dagen, einde_gemaild_op, round(extract(epoch from loopt_tot - now()) / 86400)::int as dagen from hackwijzer.abonnementen where website_id = ${website} order by status = 'gestopt' limit 1`;
  return a;
};
const ongeveer = (a, b) => assert.ok(Math.abs(a - b) <= 3, `${a} is niet ongeveer ${b}`);
const terug = (b) => W.herroep({ nummer: b.nummer, email: EMAIL });

test('een bestelling telt één keer', metDb, async () => {
  const b = await koop('jaar');
  assert.equal(await W.activeerBestelling(b.id, 'nog-eens'), false);
  ongeveer((await stand()).dagen, 365);
});

test('gratis maand, daarna een betaalde maand: terugdraaien geeft de gratis maand terug', metDb, async () => {
  await koop('eenmalig');
  assert.equal(await W.startCheck(klant, website), null);
  assert.equal((await stand()).proef, true);
  await sql`update hackwijzer.abonnementen set einde_gemaild_op = now() where website_id = ${website}`;
  const m = await koop('maand');
  let a = await stand();
  assert.deepEqual([a.proef, a.einde_gemaild_op], [false, null]);
  ongeveer(a.dagen, 61);
  assert.equal(await terug(m), true);
  a = await stand();
  assert.deepEqual([a.proef, a.status, a.product], [true, 'actief', 'maand']);
  ongeveer(a.dagen, 30);
});

test('ongedaan maken laat een eerder betaald jaar staan, en terugbetalen haalt niet nog eens iets weg', metDb, async () => {
  await koop('jaar');
  const m = await koop('maand');
  ongeveer((await stand()).dagen, 395);
  assert.equal(await terug(m), true);
  let a = await stand();
  assert.deepEqual([a.product, a.status, a.elke_dagen], ['jaar', 'actief', 14]);
  ongeveer(a.dagen, 365);
  assert.ok(await W.trekBestellingIn(m.id));
  a = await stand();
  assert.equal(a.status, 'actief');
  ongeveer(a.dagen, 365);
});

test('de eerste van twee terugdraaien schuift de tweede naar voren', metDb, async () => {
  const m = await koop('maand');
  const j = await koop('jaar');
  assert.equal(await terug(m), true);
  const a = await stand();
  assert.deepEqual([a.product, a.status], ['jaar', 'actief']);
  ongeveer(a.dagen, 365);
  assert.equal(await terug(j), true);
  assert.equal((await stand()).status, 'gestopt');
});

test('een verlengde maand terugdraaien haalt die maand weg en zegt op', metDb, async () => {
  const m = await koop('maand');
  assert.equal(await W.verlengAbonnement(m.id, 'incasso-winkel-test'), true);
  assert.equal(await W.verlengAbonnement(m.id, 'incasso-winkel-test'), false);
  ongeveer((await stand()).dagen, 61);
  const [n] = await sql`select nummer from hackwijzer.bestellingen where betaal_ref = 'incasso-winkel-test'`;
  assert.equal(await terug({ nummer: Number(n.nummer) }), true);
  const a = await stand();
  assert.equal(a.status, 'opgezegd'); // er wordt niets meer afgeschreven
  ongeveer(a.dagen, 30);
});

test('website weggehaald tussen bestellen en betalen: hij komt terug', metDb, async () => {
  const b = await W.maakBestelling(klant, HOST, 'maand');
  await sql`delete from hackwijzer.websites where id = ${website}`;
  assert.equal(await W.activeerBestelling(b.id, 'x-winkel-test'), true);
  const [w] = await sql`select w.hostnaam from hackwijzer.bestellingen b join hackwijzer.websites w on w.id = b.website_id where b.id = ${b.id}`;
  assert.equal(w.hostnaam, HOST);
});

test('account weg tussen bestellen en betalen: de betaling blijft staan en Beheer hoort het', metDb, async () => {
  const b = await W.maakBestelling(klant, HOST, 'maand');
  await sql`delete from hackwijzer.klanten where id = ${klant}`;
  assert.equal(await W.activeerBestelling(b.id, 'y-winkel-test'), false);
  const [r] = await sql`select status from hackwijzer.bestellingen where id = ${b.id}`;
  assert.equal(r.status, 'betaald');
  const weg = await sql`delete from hackwijzer.audit_log where actie = 'bestelling.zonder_account' and doel = ${String(b.nummer)} returning id`;
  assert.equal(weg.length, 1);
});
