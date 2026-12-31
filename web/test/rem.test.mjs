// De rem op robots, met verzoeken die tegelijk aankomen. Draait alleen met TEST_DATABASE_URL (zie winkel.test.mjs).
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
process.env.RESEND_API_KEY = 'test';
delete process.env.WORKER_URL;
const echteFetch = globalThis.fetch;
let R, S, M, W, sql, verstuurd = 0, mailLukt = true;
globalThis.fetch = async (u, ...rest) => {
  if (!String(u).startsWith('https://api.resend.com')) return echteFetch(u, ...rest);
  verstuurd++;
  return new Response('{}', { status: mailLukt ? 200 : 500 });
};
const tegelijk = (n, f) => Promise.all(Array.from({ length: n }, (_, i) => f(i)));
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const tel = (l, f) => l.filter(f).length;
const schoon = async () => {
  await sql`delete from hackwijzer.beheer_pogingen`;
  await sql`delete from hackwijzer.verbruik`;
  await sql`delete from hackwijzer.mail_fouten where aan like '%@rem.test'`;
  await sql`delete from hackwijzer.scans where hostnaam like '%rem.test'`;
  await sql`delete from hackwijzer.bestellingen where hostnaam like '%rem.test'`;
  await sql`delete from hackwijzer.klanten where email like '%@rem.test'`;
};
before(async () => {
  if (!URL_DB) return;
  process.env.DATABASE_URL = URL_DB;
  R = await import('../lib/rem.ts');
  S = await import('../lib/nieuwe-scan.ts');
  M = await import('../lib/mail.ts');
  W = await import('../lib/klant/winkel.ts');
  sql = (await import('../lib/db.ts')).db();
});
after(async () => { if (sql) { await schoon(); await sql.end(); } globalThis.fetch = echteFetch; });
beforeEach(async () => { verstuurd = 0; mailLukt = true; if (sql) await schoon(); });

test('dertig pogingen tegelijk: precies het toegestane aantal komt erdoor', metDb, async () => {
  const g = [{ sleutel: 'a:rem', max: 5, minuten: 15 }, { sleutel: 'b:rem', max: 9, minuten: 60 }];
  const uit = await tegelijk(30, () => R.neemPoging(g));
  assert.equal(tel(uit, (x) => x.vol === null), 5);
  assert.equal(uit.find((x) => x.vol)?.vol, 'a:rem');
  await R.geefPogingTerug(uit.find((x) => x.ids).ids);
  assert.equal((await R.neemPoging(g)).vol, null);
});

test('scans: grens per aansluiting, per hoofddomein en voor de wachtrij', metDb, async () => {
  const een = await tegelijk(25, (i) => S.nieuweScan(`s${i}-rem.test`, 'ip-1'));
  assert.equal(tel(een, (x) => x.id), S.PER_IP_PER_UUR);
  const sub = await tegelijk(30, (i) => S.nieuweScan(`s${i}.slachtoffer-rem.test`, `ip-sub-${i}`));
  assert.equal(tel(sub, (x) => x.id), S.PER_DOMEIN_PER_UUR);
  const zelfde = await tegelijk(8, (i) => S.nieuweScan('zelfde-rem.test', `ip-z-${i}`));
  assert.equal(new Set(zelfde.map((x) => x.id)).size, 1);
  const rij = await tegelijk(60, (i) => S.nieuweScan(`w${i}-rem.test`, `ip-w-${i}`));
  assert.equal(tel(rij, (x) => x.id), S.MAX_WACHTEND - S.PER_IP_PER_UUR - S.PER_DOMEIN_PER_UUR - 1);
  assert.equal(rij.find((x) => x.fout).status, 503);
});

test('mails die tegelijk vertrekken gaan niet over de grens, en een mislukte mail telt niet mee', metDb, async () => {
  const mail = (grens) => M.stuurMail({ aan: 'x@rem.test', onderwerp: 'x', tekst: 'x', html: 'x', grens }).then(() => true, () => false);
  assert.equal(tel(await tegelijk(20, () => mail(7)), Boolean), 7);
  assert.equal(verstuurd, 7);
  assert.equal(await mail(undefined), true); // een waarschuwing aan een klant gaat altijd door
  mailLukt = false;
  assert.equal(await mail(undefined), false);
  const [v] = await sql`select aantal from hackwijzer.verbruik where dienst = 'mail'`;
  assert.equal(v.aantal, 8);
});

test('beheer: veertig wachtwoorden tegelijk proberen levert er vijf op', metDb, async () => {
  const { loginAction } = await import('../app/admin/actions.ts');
  const uit = await tegelijk(40, (i) => loginAction(null, form({ email: 'baas@rem.test', wachtwoord: `Welkom${i}` })));
  assert.equal(tel(uit, (x) => x.error.includes('klopt niet')), 5);
  await sql`delete from hackwijzer.audit_log where actor = 'baas@rem.test'`;
});

test('andermans aankoop ongedaan maken: na vijf keer raden is het voor dat adres klaar', metDb, async () => {
  const { herroepAction } = await import('../app/herroepen/actions.ts');
  const klant = await W.klantVoor('piet@rem.test');
  const b = await W.maakBestelling(klant, 'rem.test', 'jaar');
  await W.activeerBestelling(b.id, 'ref-rem-test');
  const goed = { nummer: String(b.nummer), email: 'piet@rem.test' };
  const uit = await tegelijk(7, () => herroepAction(null, form({ ...goed, nummer: '999999999' })));
  assert.equal(tel(uit, (x) => x.fout.startsWith('We vonden geen')), 5);
  assert.ok((await herroepAction(null, form(goed))).fout);
  await sql`delete from hackwijzer.beheer_pogingen`;
  assert.ok((await herroepAction(null, form(goed))).ok);
});

test('besteld zonder inloggen: geen website in het account en geen inlogmail tot er betaald is', metDb, async () => {
  const { vraagLinkAction } = await import('../app/inloggen/actions.ts');
  const klant = await W.klantVoor('kees@rem.test');
  const b = await W.maakBestelling(klant, 'kees-rem.test', 'eenmalig', false);
  const sites = () => sql`select 1 from hackwijzer.websites where klant_id = ${klant}`;
  const vraag = async () => { verstuurd = 0; assert.ok((await vraagLinkAction(null, form({ email: 'kees@rem.test' }))).klaar); await new Promise((r) => setTimeout(r, 300)); return verstuurd; };
  assert.equal((await sites()).length, 0);
  assert.equal(await vraag(), 0);
  assert.equal(await W.activeerBestelling(b.id, 'ref-rem-kees'), true);
  assert.equal((await sites()).length, 1);
  assert.equal(await vraag(), 1);
});
