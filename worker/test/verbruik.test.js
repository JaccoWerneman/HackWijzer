import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import postgres from 'postgres';
import { verbruikMail } from '../src/mail.js';
import { GRENZEN, reserveerGoogle, stand, tel, waarschuwVerbruik } from '../src/verbruik.js';

test('grenzen zijn gelijk aan die van de website, en Google blijft gratis', async () => {
  const ts = await readFile(new URL('../../web/lib/verbruik.ts', import.meta.url), 'utf8');
  for (const [k, v] of Object.entries(GRENZEN)) assert.equal(Number(ts.match(new RegExp(`\\b${k}: ([\\d_]+)`))[1].replaceAll('_', '')), v, k);
  assert.ok(GRENZEN.google < 100_000);
});

test('mail voor elke grens', () => {
  for (const [wat, grens] of Object.entries(GRENZEN)) assert.match(verbruikMail({ wat, grens, aantal: grens * 0.9 }).tekst, /90%/);
  assert.match(verbruikMail({ wat: 'google', grens: 40000, aantal: 40000, vol: true }).onderwerp, /pauze/);
});

const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
let sql;
before(() => { if (URL_DB) sql = postgres(URL_DB, { max: 2, onnotice: () => {} }); });
after(async () => { if (sql) await sql.end(); });
// In een transactie die we terugdraaien, zodat andere tests met Google-controles er geen last van hebben.
const los = (f) => sql.begin(async (t) => {
  await t`delete from hackwijzer.verbruik`; await t`delete from hackwijzer.verbruik_meldingen`;
  await f(t); throw new Error('terug');
}).catch((e) => { if (e.message !== 'terug') throw e; });

test('google stopt bij de maandgrens; een vorige maand telt niet mee', metDb, () => los(async (t) => {
  await t`insert into hackwijzer.verbruik (dag, dienst, aantal) values (date_trunc('month', now() at time zone 'UTC')::date - 1, 'google', 99)`;
  assert.equal(await reserveerGoogle(t, 2), true);
  assert.equal(await reserveerGoogle(t, 2), true);
  assert.equal(await reserveerGoogle(t, 2), false);
  assert.equal((await stand(t))[0].aantal, 2);
}));

test('waarschuwing: één keer bij 90% en één keer bij de pauze, opnieuw na een mailfout', metDb, () => los(async (t) => {
  const mails = [];
  const ronde = (aantal, stuur = async (m) => { mails.push(m.onderwerp); }) => waarschuwVerbruik(t, stuur, true, [{ wat: 'google', periode: '2026-12', aantal, grens: 100 }]);
  await ronde(89); assert.equal(mails.length, 0);
  await ronde(90, async () => { throw new Error('stuk'); });
  await ronde(90); await ronde(95); assert.equal(mails.length, 1);
  await ronde(100); await ronde(100); assert.equal(mails.length, 2);
  assert.match(mails[1], /pauze/);
  await tel(t, 'mail'); await tel(t, 'mail');
  assert.equal((await stand(t))[1].aantal, 2);
}));
