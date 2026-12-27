import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { geblokkeerd } from '../src/blokkade.js';
import { meldEinde } from '../src/bewaking.js';
import { bewijsGoed, bewijsWegBijCheck, loopBewijzenNa, mailBewijs, planChecks, schuifNaEersteCheck, UITSTEL_DAGEN, verwerkChecks } from '../src/klantwerk.js';

/* Met een echte database, net als bewaking.test.js. */
const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
let sql, k, w, mails;
const stuur = async (m) => { mails.push(m); return true; };
const schoon = () => sql`delete from hackwijzer.klanten where email like '%@klantwerk.test'`;
before(() => { if (URL_DB) sql = postgres(URL_DB, { max: 2, connection: { search_path: 'hackwijzer' }, onnotice: () => {} }); });
after(async () => { if (sql) { await schoon(); await sql`delete from hackwijzer.blocklist where hostnaam like '%.klantwerk.test'`; await sql.end(); } });
beforeEach(async () => {
  if (!sql) return;
  mails = [];
  await schoon();
  [k] = await sql`insert into hackwijzer.klanten (email) values ('jan@klantwerk.test') returning id`;
  [w] = await sql`insert into hackwijzer.websites (klant_id, hostnaam, bewijs_code, bewijs_status, bewijs_methode, bewezen_op) values (${k.id}, 'site.klantwerk.test', 'x', 'goed', 'dns', now()) returning id`;
});
const abo = async (extra = {}) => (await sql`insert into hackwijzer.abonnementen ${sql({ klant_id: k.id, website_id: w.id, product: 'maand', elke_dagen: 30, loopt_tot: new Date(Date.now() + 20 * 86400e3), ...extra })} returning id`)[0].id;
const site = async () => (await sql`select * from hackwijzer.websites where id = ${w.id}`)[0];
const lees = async (id) => (await sql`select * from hackwijzer.abonnementen where id = ${id}`)[0];
const uren = (d) => Math.round((new Date(d) - Date.now()) / 3600e3);
const klik = () => sql`update hackwijzer.websites set bewijs_weg_op = case when bewijs_status = 'goed' then coalesce(bewijs_weg_op, now()) end, bewijs_status = 'controleren' where id = ${w.id}`;
const later = () => sql`update hackwijzer.websites set bewijs_weg_op = now() - make_interval(days => ${UITSTEL_DAGEN + 1}), bewijs_gemaild_op = now() - make_interval(days => ${UITSTEL_DAGEN}) where id = ${w.id}`;

test('bewijs weg tijdens een abonnement: een week uitstel, twee mails en daarna stil', metDb, async () => {
  await abo();
  await bewijsWegBijCheck(sql, w.id, 'Code niet gevonden');
  assert.equal((await site()).bewijs_status, 'goed');
  await mailBewijs(sql, stuur, true);
  await mailBewijs(sql, stuur, true);
  assert.equal(mails.length, 1);
  assert.match(mails[0].onderwerp, /zet je code terug voor/);
  await later();
  await bewijsWegBijCheck(sql, w.id, 'Code niet gevonden');
  const s = await site();
  assert.deepEqual([s.bewijs_status, s.bewijs_weg_op, s.bewijs_gestopt_op instanceof Date], ['mislukt', null, true]);
  await mailBewijs(sql, stuur, true);
  await mailBewijs(sql, stuur, true);
  assert.equal(mails.length, 2);
  assert.match(mails[1].onderwerp, /staat stil/);
  await bewijsGoed(sql, w.id, 'dns');
  assert.deepEqual([(await site()).bewijs_status, (await site()).bewijs_gestopt_op], ['goed', null]);
});

test('zonder abonnement of zonder eerder bewijs is er geen uitstel', metDb, async () => {
  await bewijsWegBijCheck(sql, w.id, 'weg');
  assert.equal((await site()).bewijs_status, 'mislukt');
  await abo();
  await klik();
  await loopBewijzenNa(sql, async () => ({ ok: false, melding: 'Niet gevonden' }));
  assert.equal((await site()).bewijs_status, 'mislukt');
  await mailBewijs(sql, stuur, true);
  assert.equal(mails.length, 0);
});

test('een klik op Controleer stopt de bewaking niet meteen', metDb, async () => {
  await abo();
  await klik();
  await loopBewijzenNa(sql, async () => ({ ok: false, onzeker: true, melding: 'DNS reageert niet' }));
  assert.deepEqual([(await site()).bewijs_status, (await site()).bewijs_weg_op], ['goed', null]);
  await klik();
  await loopBewijzenNa(sql, async () => ({ ok: false, melding: 'Niet gevonden' }));
  assert.deepEqual([(await site()).bewijs_status, (await site()).bewijs_weg_op instanceof Date], ['goed', true]);
  await klik();
  await loopBewijzenNa(sql, async () => ({ ok: true, methode: 'meta' }));
  assert.deepEqual([(await site()).bewijs_methode, (await site()).bewijs_weg_op], ['meta', null]);
});

test('een mislukte automatische check komt na een uur en na een dag terug, daarna een mail', metDb, async () => {
  const id = await abo({ volgende_check_op: new Date(Date.now() - 1000) });
  for (const verwacht of [1, 24, 720]) {
    await planChecks(sql);
    await planChecks(sql);
    const [{ n }] = await sql`select count(*)::int as n from hackwijzer.scans where website_id = ${w.id} and status = 'wacht'`;
    assert.equal(n, 1);
    await sql`update hackwijzer.scans set status = 'mislukt' where website_id = ${w.id} and status = 'wacht'`;
    await verwerkChecks(sql, stuur);
    assert.equal(uren((await lees(id)).volgende_check_op), verwacht);
    await sql`update hackwijzer.abonnementen set volgende_check_op = now() where id = ${id}`;
  }
  assert.deepEqual(mails.map((m) => m.aan), ['jan@klantwerk.test']);
  await planChecks(sql);
  await sql`update hackwijzer.scans set status = 'klaar' where website_id = ${w.id} and status = 'wacht'`;
  await verwerkChecks(sql, stuur);
  assert.equal((await lees(id)).check_scan_id, null);
  assert.equal(mails.length, 1);
});

test('lag het aan het bewijs, dan telt de check niet als mislukt', metDb, async () => {
  const id = await abo({ volgende_check_op: new Date(Date.now() - 1000) });
  await planChecks(sql);
  await bewijsWegBijCheck(sql, w.id, 'weg');
  await sql`update hackwijzer.scans set status = 'mislukt' where website_id = ${w.id}`;
  await verwerkChecks(sql, stuur);
  const a = await lees(id);
  assert.deepEqual([uren(a.volgende_check_op), a.check_pogingen, mails.length], [24, 0, 0]);
});

test('lukt de eerste check pas later, dan schuiven de dertig dagen en de gratis maand mee', metDb, async () => {
  const dag = (n) => new Date(Date.now() + n * 86400e3);
  const [b] = await sql`insert into hackwijzer.bestellingen (klant_id, website_id, hostnaam, product, bedrag_cent, status, toegang_tot) values (${k.id}, ${w.id}, 'site.klantwerk.test', 'eenmalig', 3995, 'betaald', ${dag(27)}) returning id`;
  const id = await abo({ proef: true, loopt_tot: dag(28), bestelling_id: b.id });
  await sql`insert into hackwijzer.scans (type, hostnaam, website_id, status, aangemaakt_op) values ('diep', 'site.klantwerk.test', ${w.id}, 'mislukt', ${dag(-3)})`;
  const [s] = await sql`insert into hackwijzer.scans (type, hostnaam, website_id, status) values ('diep', 'site.klantwerk.test', ${w.id}, 'klaar') returning id, website_id`;
  await schuifNaEersteCheck(sql, s);
  assert.equal(uren((await sql`select toegang_tot from hackwijzer.bestellingen where id = ${b.id}`)[0].toegang_tot), 30 * 24);
  assert.equal(uren((await lees(id)).loopt_tot), 31 * 24);
  const [s2] = await sql`insert into hackwijzer.scans (type, hostnaam, website_id, status) values ('diep', 'site.klantwerk.test', ${w.id}, 'klaar') returning id, website_id`;
  await schuifNaEersteCheck(sql, s2);
  assert.equal(uren((await lees(id)).loopt_tot), 31 * 24);
});

test('een jaar bewaking: één mail in de laatste dertig dagen', metDb, async () => {
  await abo({ product: 'jaar', elke_dagen: 14 });
  await meldEinde(sql, stuur, true);
  await meldEinde(sql, stuur, true);
  assert.equal(mails.length, 1);
  assert.match(mails[0].tekst, /nieuw jaar bestellen/);
});

test('de blokkeerlijst geldt ook voor alles onder een hoofddomein', metDb, async () => {
  await sql`insert into hackwijzer.blocklist (hostnaam) values ('dicht.klantwerk.test') on conflict do nothing`;
  const op = async (h) => (await sql`select ${geblokkeerd(sql, h)} as ja`)[0].ja;
  assert.deepEqual([await op('dicht.klantwerk.test'), await op('www.dicht.klantwerk.test'), await op('shop.dicht.klantwerk.test'), await op('nietdicht.klantwerk.test'), await op('klantwerk.test')], [true, true, true, false, false]);
});
