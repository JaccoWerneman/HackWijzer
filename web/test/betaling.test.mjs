// Betalen via Mollie, met een nagebootste Mollie. Draait alleen met TEST_DATABASE_URL: een lege Postgres waarin db/*.sql is gedraaid.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
delete process.env.RESEND_API_KEY; // nooit echte mail
delete process.env.WORKER_URL;
process.env.MOLLIE_API_KEY = 'live_nep'; // fetch hieronder gaat nooit naar de echte Mollie
const EMAIL = 'mol@betaal.test', HOST = 'betaal.test';
let W, B, POST, sql, klant, website, mol;

/** Het kleine stukje NextRequest dat de route gebruikt. */
class NextRequest extends Request { nextUrl = new URL(this.url); }

const nieuweMollie = () => ({ betalingen: {}, abos: {}, terug: [], stuk: false, n: 0, vragen: 0 });
globalThis.fetch = async (url, { method, body }) => {
  const pad = String(url).replace('https://api.mollie.com/v2', '');
  assert.notEqual(pad, String(url), `onverwacht adres: ${url}`);
  const j = body ? JSON.parse(body) : {}, geef = (o, status = 200) => new Response(JSON.stringify(o), { status });
  const nr = (p) => `${p}_t${process.pid}x${Date.now().toString(36)}x${++mol.n}`;
  mol.vragen++;
  if (mol.stuk) return geef({ detail: 'stuk' }, 503);
  let m;
  if (pad === '/customers') return geef({ id: nr('cst') }, 201);
  if (pad === '/payments') { const id = nr('tr'); return geef(mol.betalingen[id] = { id, mode: 'live', status: 'open', ...j, _links: { checkout: { href: `https://nep/${id}` } } }, 201); }
  if ((m = pad.match(/^\/payments\/(\w+)\/refunds$/))) { mol.terug.push([m[1], j.amount.value]); return geef({}, 201); }
  if ((m = pad.match(/^\/payments\/(\w+)$/))) return mol.betalingen[m[1]] ? geef(mol.betalingen[m[1]]) : geef({ detail: 'weg' }, 404);
  if ((m = pad.match(/^\/customers\/(\w+)\/subscriptions$/))) {
    if (method === 'GET') return geef({ _embedded: { subscriptions: Object.values(mol.abos).filter((a) => a.klant === m[1]) } });
    const id = nr('sub'); return geef(mol.abos[id] = { id, klant: m[1], status: 'active', ...j }, 201);
  }
  if ((m = pad.match(/^\/customers\/\w+\/subscriptions\/(\w+)$/))) { if (method === 'DELETE') mol.abos[m[1]].status = 'canceled'; return geef(mol.abos[m[1]]); }
  throw new Error(`nep-Mollie kent ${method} ${pad} niet`);
};

const schoon = async () => {
  await sql`delete from hackwijzer.incassos where bestelling_id in (select id from hackwijzer.bestellingen where hostnaam = ${HOST})`;
  await sql`delete from hackwijzer.bestellingen where hostnaam = ${HOST}`; await sql`delete from hackwijzer.klanten where email = ${EMAIL}`;
};
before(async () => {
  if (!URL_DB) return;
  process.env.DATABASE_URL = URL_DB;
  W = await import('../lib/klant/winkel.ts');
  B = await import('../lib/betaling.ts');
  ({ POST } = await import('../app/api/betaling/route.ts'));
  sql = (await import('../lib/db.ts')).db();
});
after(async () => { if (sql) { await schoon(); await sql.end(); } });
beforeEach(async () => {
  if (!sql) return;
  mol = nieuweMollie();
  await schoon();
  klant = await W.klantVoor(EMAIL);
  website = await W.websiteVoor(klant, HOST);
  await sql`update hackwijzer.websites set bewijs_status = 'goed' where id = ${website}`;
});

/** Zoals Mollie het meldt: op het adres dat wij bij de betaling of de incasso opgaven. */
const bericht = async (id) => {
  const p = mol.betalingen[id], adres = p.webhookUrl ?? mol.abos[p.subscriptionId].webhookUrl;
  const r = await POST(new NextRequest(adres, { method: 'POST', body: new URLSearchParams({ id }) }));
  assert.equal(r.status, 200);
};
const meld = (id, wat) => { Object.assign(mol.betalingen[id], wat); return bericht(id); };
/** Bestelt en betaalt. Geeft de bestelling met het nummer van de betaling. */
const koop = async (product) => {
  const b = await W.maakBestelling(klant, HOST, product);
  const tr = (await B.startBetaling(b.id)).split('/').pop();
  await meld(tr, { status: 'paid' });
  return { ...b, tr };
};
const incassos = () => Object.values(mol.abos);
/** Mollie schrijft een maand af. */
const schrijfAf = async (abo, status = 'paid') => {
  const id = `tr_r${process.pid}x${Date.now().toString(36)}x${++mol.n}`;
  mol.betalingen[id] = { id, mode: 'live', status, amount: abo.amount, subscriptionId: abo.id, metadata: abo.metadata, _links: {} };
  await bericht(id);
  return id;
};
const stand = async () => (await sql`select id, product, status, proef, round(extract(epoch from betaald_tot - now()) / 86400)::int as betaald, round(extract(epoch from loopt_tot - now()) / 86400)::int as loopt
  from hackwijzer.abonnementen where website_id = ${website} order by status = 'gestopt' limit 1`)[0];
const rij = async (tr) => (await sql`select *, round(extract(epoch from periode_van - now()) / 86400)::int as van from hackwijzer.bestellingen where betaal_ref = ${tr}`)[0];
/** Doet alsof er zoveel dagen voorbij zijn. */
const later = async (dagen) => {
  await sql`update hackwijzer.abonnementen set loopt_tot = loopt_tot - make_interval(days => ${dagen}), betaald_tot = betaald_tot - make_interval(days => ${dagen}), opgezegd_op = opgezegd_op - make_interval(days => ${dagen}) where website_id = ${website}`;
  await sql`update hackwijzer.bestellingen set betaald_op = betaald_op - make_interval(days => ${dagen}), periode_van = periode_van - make_interval(days => ${dagen}), periode_tot = periode_tot - make_interval(days => ${dagen}) where hostnaam = ${HOST}`;
};
const ongeveer = (a, b) => assert.ok(Math.abs(a - b) <= 3, `${a} is niet ongeveer ${b}`);

test('losse betaling: geen machtiging, dubbele melding telt één keer, verkeerd bedrag telt niet', metDb, async () => {
  const b = await W.maakBestelling(klant, HOST, 'eenmalig');
  const url = await B.startBetaling(b.id);
  assert.equal(await B.startBetaling(b.id), url); // dezelfde betaling, niet een tweede
  const tr = url.split('/').pop();
  assert.equal(mol.betalingen[tr].customerId, undefined);
  await meld(tr, { status: 'paid', amount: { currency: 'EUR', value: '0.01' } });
  assert.equal(await rij(tr), undefined);
  mol.betalingen[tr].amount.value = '39.95';
  await Promise.all([bericht(tr), bericht(tr)]);
  assert.equal((await rij(tr)).status, 'betaald');
  assert.equal((await sql`select 1 from hackwijzer.bestellingen where hostnaam = ${HOST}`).length, 1);
});

test('maand: één incasso die begint waar de betaalde maand stopt, ook met de gratis maand ervoor', metDb, async () => {
  await koop('eenmalig');
  assert.equal(await W.startCheck(klant, website), null);
  const b = await W.maakBestelling(klant, HOST, 'maand');
  const tr = (await B.startBetaling(b.id)).split('/').pop();
  assert.equal(mol.betalingen[tr].sequenceType, 'first');
  mol.betalingen[tr].status = 'paid';
  await Promise.all([bericht(tr), bericht(tr)]);
  assert.equal(incassos().length, 1);
  const a = await stand();
  ongeveer(a.betaald, 61);
  assert.equal(a.loopt, a.betaald + 14);
  ongeveer((new Date(incassos()[0].startDate) - Date.now()) / 864e5, a.betaald);
});

test('volgende maand sluit aan op de vorige, ook als de incasso later binnenkomt', metDb, async () => {
  await koop('maand');
  await later(35); // de maand is een paar dagen voorbij, de incasso is nog onderweg
  assert.ok((await stand()).betaald < 0);
  const voor = (await stand()).betaald;
  const tr = await schrijfAf(incassos()[0]);
  await bericht(tr);
  const a = await stand();
  ongeveer(a.betaald, voor + 30);
  assert.equal(a.loopt, a.betaald + 14);
  assert.equal((await rij(tr)).van, voor);
  assert.equal(incassos()[0].status, 'active');
});

test('ongedaan maken stopt de incasso, laat geen respijt over en geeft de gratis maand terug', metDb, async () => {
  await koop('eenmalig');
  await W.startCheck(klant, website);
  const m = await koop('maand');
  assert.equal(await W.herroep({ nummer: m.nummer, email: EMAIL }), true);
  await B.werkIncassosBij();
  const a = await stand();
  assert.deepEqual([a.proef, a.betaald], [true, null]);
  ongeveer(a.loopt, 30);
  assert.equal(incassos()[0].status, 'canceled');
  assert.deepEqual(await B.betaalTerug(m.id), { nummer: m.nummer });
  assert.deepEqual(mol.terug, [[m.tr, '9.00']]);
  ongeveer((await stand()).loopt, 30);
});

test('zonder gratis maand is ongedaan maken meteen klaar', metDb, async () => {
  const m = await koop('maand');
  assert.equal(await W.herroep({ nummer: m.nummer, email: EMAIL }), true);
  assert.equal((await stand()).status, 'gestopt');
});

test('opzeggen: loopt tot het einde van de maand, en een late incasso gaat terug', metDb, async () => {
  await koop('maand');
  const voor = await stand();
  await W.zegOp(klant, voor.id);
  mol.stuk = true;
  await assert.rejects(B.werkIncassosBij());
  mol.stuk = false;
  await B.werkIncassosBij(); // zoals de storingscontrole doet
  assert.equal(incassos()[0].status, 'canceled');
  assert.equal((await stand()).loopt, voor.betaald);
  const tr = await schrijfAf(incassos()[0]);
  assert.ok((await rij(tr)).herroepen_op);
  assert.equal((await stand()).loopt, voor.betaald);
});

test('opgezegd terwijl de incasso onderweg is: die maand hoort er nog bij', metDb, async () => {
  await koop('maand');
  await later(35);
  const voor = await stand();
  await W.zegOp(klant, voor.id);
  const tr = await schrijfAf(incassos()[0]);
  assert.equal((await rij(tr)).herroepen_op, null);
  const a = await stand();
  assert.deepEqual([a.status, a.loopt], ['opgezegd', a.betaald]);
  ongeveer(a.loopt, voor.betaald + 30);
});

test('een oude maand teruggeboekt: geen volgende incasso meer', metDb, async () => {
  const m = await koop('maand');
  await later(35);
  await schrijfAf(incassos()[0]);
  const voor = await stand();
  await meld(m.tr, { amountChargedBack: { currency: 'EUR', value: '9.00' } });
  const a = await stand();
  assert.deepEqual([a.status, a.loopt], ['opgezegd', voor.betaald]);
  assert.equal(incassos()[0].status, 'canceled');
});

test('de lopende maand teruggeboekt: alles stopt', metDb, async () => {
  await koop('maand');
  await later(35);
  const tr = await schrijfAf(incassos()[0]);
  await meld(tr, { amountChargedBack: { currency: 'EUR', value: '9.00' } });
  assert.equal((await stand()).status, 'gestopt');
  assert.equal(incassos()[0].status, 'canceled');
});

test('account weg: de incasso stopt, en een open betaling blijft bewaard', metDb, async () => {
  await koop('maand');
  const b = await W.maakBestelling(klant, HOST, 'eenmalig');
  const tr = (await B.startBetaling(b.id)).split('/').pop();
  await sql`delete from hackwijzer.klanten where id = ${klant}`;
  await B.werkIncassosBij();
  assert.equal(incassos()[0].status, 'canceled');
  await meld(tr, { status: 'paid' });
  await bericht(tr);
  assert.equal((await rij(tr)).status, 'betaald');
  assert.equal((await sql`delete from hackwijzer.audit_log where actie = 'bestelling.zonder_account' and doel = ${String(b.nummer)} returning id`).length, 1);
  assert.deepEqual(await B.betaalTerug(b.id), { nummer: b.nummer });
});

test('website weg tussen bestellen en betalen: betalen kan nog', metDb, async () => {
  const b = await W.maakBestelling(klant, HOST, 'jaar');
  await sql`delete from hackwijzer.websites where id = ${website}`;
  const tr = (await B.startBetaling(b.id)).split('/').pop();
  await meld(tr, { status: 'paid' });
  assert.ok((await rij(tr)).website_id);
});

test('testsleutel: alleen een testbestelling kan betaald worden', metDb, async () => {
  process.env.MOLLIE_API_KEY = 'test_nep';
  try {
    const b = await W.maakBestelling(klant, HOST, 'jaar');
    assert.equal(await B.startBetaling(b.id), null);
    await sql`update hackwijzer.bestellingen set test = true where id = ${b.id}`;
    assert.ok(await B.startBetaling(b.id));
  } finally { process.env.MOLLIE_API_KEY = 'live_nep'; }
});

test('nepmelding: zonder een bestaande bestelling in het adres vragen we Mollie niets', metDb, async () => {
  const m = (q) => POST(new NextRequest(`https://hackwijzer.nl/api/betaling${q}`, { method: 'POST', body: new URLSearchParams({ id: 'tr_nep' }) }));
  for (const q of ['', '?bestelling=x', '?bestelling=00000000-0000-4000-8000-000000000000']) assert.equal((await m(q)).status, 200);
  assert.equal(mol.vragen, 0);
});

test('besteld zonder inloggen: de website komt pas na betaling in het account', metDb, async () => {
  await sql`delete from hackwijzer.websites where id = ${website}`;
  const b = await W.maakBestelling(klant, HOST, 'eenmalig', false);
  const tr = (await B.startBetaling(b.id)).split('/').pop();
  assert.equal((await sql`select 1 from hackwijzer.websites where klant_id = ${klant}`).length, 0);
  await meld(tr, { status: 'paid' });
  assert.equal((await sql`select 1 from hackwijzer.websites where klant_id = ${klant}`).length, 1);
});
