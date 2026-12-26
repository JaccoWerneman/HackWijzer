import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { MAIL_RUIMTE, oordeel, verwerk, zetKlaar } from '../src/herscan.js';

test('een lager cijfer kijken we eerst na, een hoger cijfer niet', () => {
  assert.equal(oordeel({ was: 'B', nu: 'B', nakijken: false }), 'gelijk');
  assert.equal(oordeel({ was: 'B', nu: 'D', nakijken: false }), 'nakijken');
  assert.equal(oordeel({ was: 'B', nu: 'D', nakijken: true }), 'mailen');
  assert.equal(oordeel({ was: 'B', nu: 'B', nakijken: true }), 'gelijk');
  assert.equal(oordeel({ was: 'D', nu: 'A', nakijken: false }), 'mailen');
});

/* Met een echte database, net als bewaking.test.js. */
const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
let sql, mails;
const stuur = async (m) => { mails.push(m); return true; };
before(() => { if (URL_DB) sql = postgres(URL_DB, { max: 2, connection: { search_path: 'hackwijzer' }, onnotice: () => {} }); });
after(async () => { if (sql) { await schoon(); await sql.end(); } });
const schoon = async () => {
  await sql`delete from hackwijzer.herscans where email like '%@herscan.test'`;
  await sql`delete from hackwijzer.scans where hostnaam like '%herscan.test'`;
  await sql`delete from hackwijzer.blocklist where hostnaam like '%herscan.test'`;
  await sql`delete from hackwijzer.verbruik where dienst = 'mail'`;
};
beforeEach(async () => { mails = []; if (sql) await schoon(); });

const volg = async (email, hostnaam = 'herscan.test', extra = {}) => (await sql`insert into hackwijzer.herscans ${sql({
  email: `${email}@herscan.test`, hostnaam, token: `t-${email}-${hostnaam}`, status: 'actief', laatste_cijfer: 'B', volgende_op: new Date(Date.now() - 1000), ...extra })} returning id`)[0].id;
const lees = async (id) => (await sql`select *, volgende_op - now() as over from hackwijzer.herscans where id = ${id}`)[0];
const dagen = (h) => Math.round((new Date(h.volgende_op) - Date.now()) / 86400e3);
const rond = (cijfer, status = 'klaar') => sql`update hackwijzer.scans set status = ${status}, cijfer = ${cijfer} where type = 'herscan' and hostnaam like '%herscan.test' and status = 'wacht'`;
const beurt = (id) => sql`update hackwijzer.herscans set volgende_op = now() where id = ${id}`;

test('één scan per website, en alleen voor wie bevestigd en aan de beurt is', metDb, async () => {
  const a = await volg('a'), b = await volg('b');
  const wacht = await volg('c', 'herscan.test', { status: 'wacht' });
  const later = await volg('d', 'herscan.test', { volgende_op: new Date(Date.now() + 86400e3) });
  await volg('e', 'www.dicht.herscan.test');
  await sql`insert into hackwijzer.blocklist (hostnaam) values ('dicht.herscan.test')`;
  await zetKlaar(sql); await zetKlaar(sql);
  const scans = await sql`select * from hackwijzer.scans where hostnaam like '%herscan.test'`;
  assert.equal(scans.length, 1);
  assert.equal(scans[0].type, 'herscan');
  assert.equal((await lees(a)).scan_id, scans[0].id);
  assert.equal((await lees(b)).scan_id, scans[0].id);
  assert.equal((await lees(wacht)).scan_id, null);
  assert.equal((await lees(later)).scan_id, null);
});

test('gelijk cijfer geeft geen mail', metDb, async () => {
  const a = await volg('a');
  await zetKlaar(sql); await rond('B'); await verwerk(sql, stuur);
  assert.equal(mails.length, 0);
  const h = await lees(a);
  assert.equal(h.scan_id, null);
  assert.ok(dagen(h) >= 28);
});

test('lager cijfer: pas na een tweede scan één mail, daarna is het nieuwe cijfer de maat', metDb, async () => {
  const a = await volg('a');
  await zetKlaar(sql); await rond('D'); await verwerk(sql, stuur);
  assert.equal(mails.length, 0);
  assert.equal(dagen(await lees(a)), 1);
  await beurt(a); await zetKlaar(sql); await rond('E'); await verwerk(sql, stuur); await verwerk(sql, stuur);
  assert.equal(mails.length, 1);
  assert.match(mails[0].onderwerp, /van B naar E/);
  assert.match(mails[0].eenmalig, new RegExp(`^herscan-${a}-`));
  const h = await lees(a);
  assert.deepEqual([h.laatste_cijfer, h.nakijken], ['E', false]);
});

test('hersteld bij de tweede scan: geen mail', metDb, async () => {
  const a = await volg('a');
  await zetKlaar(sql); await rond('F'); await verwerk(sql, stuur);
  await beurt(a); await zetKlaar(sql); await rond('B'); await verwerk(sql, stuur);
  assert.equal(mails.length, 0);
  assert.equal((await lees(a)).nakijken, false);
});

test('onbereikbaar: drie dagen proberen, dan volgende maand', metDb, async () => {
  const a = await volg('a');
  for (const verwacht of [1, 1, 28]) {
    await beurt(a); await zetKlaar(sql); await rond(null, 'mislukt'); await verwerk(sql, stuur);
    assert.ok(dagen(await lees(a)) >= verwacht && (verwacht > 1 || dagen(await lees(a)) === 1));
  }
  assert.equal(mails.length, 0);
});

test('mails op of mail mislukt: het bericht blijft klaarstaan', metDb, async () => {
  const a = await volg('a');
  await zetKlaar(sql); await rond('A');
  await sql`insert into hackwijzer.verbruik (dienst, aantal) values ('mail', ${MAIL_RUIMTE})`;
  assert.equal(await verwerk(sql, stuur), 0);
  assert.ok((await lees(a)).scan_id);
  await sql`delete from hackwijzer.verbruik where dienst = 'mail'`;
  await assert.rejects(verwerk(sql, async () => { throw new Error('stuk'); }));
  assert.equal((await lees(a)).laatste_cijfer, 'B');
  assert.equal(await verwerk(sql, stuur), 1);
  assert.equal((await lees(a)).laatste_cijfer, 'A');
});
