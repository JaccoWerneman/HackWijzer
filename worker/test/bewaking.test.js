import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { certGrens } from '../src/certificaat.js';
import { controleerDag, controleerGoogle, controleerOnline, GOOGLE_TUSSENTIJD, domeinGrens, meldEinde, onderdelenUit, oordeelOnline, verstuurMeldingen } from '../src/bewaking.js';
import { sporen } from '../src/hackalarm.js';
import { lekId } from '../src/lekken.js';
import { leesRdap } from '../src/rdap.js';

const stil = { certificaat: async () => null, domeinStand: async () => null, versieNu: async () => null, zoekLekken: async () => [], leesSporen: async () => null, lijkend: async () => ({ gevonden: [], onzeker: [], bekeken: [] }), even: async () => {} };
const DAG = 86400e3;
const over = (d) => new Date(Date.now() + d * DAG);

test('certificaat: waarschuwt laat genoeg om gewone verlenging niet te storen', () => {
  assert.equal(certGrens({ van: over(-60), tot: over(30) }), null);
  assert.equal(certGrens({ van: over(-49), tot: over(15) }), null); // 64 dagen geldig
  assert.equal(certGrens({ van: over(-81), tot: over(9) }), 10);
  assert.equal(certGrens({ van: over(-88), tot: over(2) }), 3);
  assert.equal(certGrens({ van: over(-91), tot: over(-1) }), 0);
  assert.equal(certGrens({ van: over(-3), tot: over(3) }), null); // certificaat van een week, halverwege
  assert.equal(certGrens({ van: over(-5), tot: over(1) }), 3);
});

test('domeinnaam: grenzen en RDAP', () => {
  assert.equal(domeinGrens(over(30)), null);
  assert.equal(domeinGrens(over(13)), 14);
  assert.equal(domeinGrens(over(-1)), 0);
  assert.deepEqual(leesRdap({ status: ['active'], events: [{ eventAction: 'expiration', eventDate: '2027-08-13T04:00:00Z' }] }), { status: 'goed', tot: '2027-08-13T04:00:00.000Z' });
  assert.deepEqual(leesRdap({ status: ['active'], events: [{ eventAction: 'registration', eventDate: '2020-01-01T00:00:00Z' }] }), { status: 'geen-datum', tot: null });
  assert.equal(leesRdap({ status: ['Pending Delete'] }).status, 'opgezegd');
});

test('een blokkade is niet offline', () => {
  assert.equal(oordeelOnline(403), true);
  assert.equal(oordeelOnline(503, { 'cf-mitigated': 'challenge' }), true);
  assert.equal(oordeelOnline(502), false);
});

/* Met een echte database: TEST_DATABASE_URL naar een lege Postgres waarin db/*.sql is gedraaid. */
const URL_DB = process.env.TEST_DATABASE_URL;
const metDb = { skip: !URL_DB && 'TEST_DATABASE_URL ontbreekt' };
let sql, site, klant, mails;
const stuur = async (m) => { mails.push(m); };

before(async () => {
  if (!URL_DB) return;
  sql = postgres(URL_DB, { max: 2, connection: { search_path: 'hackwijzer' }, onnotice: () => {} });
});
after(async () => { if (sql) await sql.end(); });

async function maakSite(meta = {}) {
  mails = [];
  await sql`delete from hackwijzer.klanten where email like '%@bewaking.test'`;
  [klant] = await sql`insert into hackwijzer.klanten (email) values ('jan@bewaking.test') returning id`;
  [site] = await sql`insert into hackwijzer.websites (klant_id, hostnaam, bewijs_code, bewijs_status) values (${klant.id}, 'voorbeeld.test', 'x', 'goed') returning id`;
  await sql`insert into hackwijzer.abonnementen (klant_id, website_id, product, elke_dagen, loopt_tot) values (${klant.id}, ${site.id}, 'maand', 30, now() + interval '20 days')`;
  await sql`insert into hackwijzer.bewaking (website_id) values (${site.id})`;
  await sql`insert into hackwijzer.scans (type, hostnaam, website_id, status, cijfer, punten, klaar_op, resultaat) values ('diep', 'voorbeeld.test', ${site.id}, 'klaar', 'B', 85, now(), ${sql.json({ meta })})`;
}
const nuAanDeBeurt = () => sql`update hackwijzer.bewaking set volgende_online_op = now(), volgende_dag_op = now() where website_id = ${site.id}`;
const meldingen = () => sql`select * from hackwijzer.meldingen where website_id = ${site.id} order by aangemaakt_op`;

test('offline: pas na drie keer, één mail, en één mail bij herstel', metDb, async () => {
  await maakSite();
  let online = false, net = true;
  const meten = { isOnline: async () => ({ online, reden: 'De server reageert niet.' }), eigenNetGoed: async () => net };
  const ronde = async () => { await nuAanDeBeurt(); await controleerOnline(sql, meten); await verstuurMeldingen(sql, stuur, true); };
  net = false; for (let i = 0; i < 4; i++) await ronde();
  assert.equal((await meldingen()).length, 0, 'eigen storing telt niet');
  net = true; await ronde(); await ronde();
  assert.equal(mails.length, 0);
  await ronde(); await ronde();
  assert.equal(mails.length, 1);
  assert.match(mails[0].onderwerp, /voorbeeld\.test: niet bereikbaar/);
  online = true; await ronde(); await ronde();
  assert.equal(mails.length, 2);
  assert.match(mails[1].onderwerp, /weer bereikbaar/);
});

test('offline: een site die steeds uitvalt geeft hooguit drie mails per dag', metDb, async () => {
  await maakSite();
  for (let i = 0; i < 5; i++) {
    await sql`insert into hackwijzer.meldingen (website_id, soort, sleutel, titel, detail) values (${site.id}, 'offline', ${`offline:${i}`}, 't', ${sql.json({ sinds: new Date(), reden: 'x' })})`;
    await verstuurMeldingen(sql, stuur, true);
  }
  assert.equal(mails.length, 3);
});

const lek = (cve) => ({ titel: `Lek ${cve}`, cve, score: 8, onopgelost: false, opgelost_in: '5.9' });
const plugin = { soort: 'plugin', slug: 'formulier', naam: 'Formulier', versie: '5.8' };

test('lek: alleen wat na de laatste check nieuw is, en niet als er al is bijgewerkt', metDb, async () => {
  await maakSite({ onderdelen: [plugin], lek_ids: [lekId(plugin, lek('CVE-1'))] });
  let bron = [lek('CVE-1')], nu = '5.8';
  const meten = { ...stil, certificaat: async () => null, domeinStand: async () => null, versieNu: async () => nu, zoekLekken: async (o, v) => (v === '5.9' ? [] : bron) };
  const ronde = async () => { await nuAanDeBeurt(); await controleerDag(sql, meten); await verstuurMeldingen(sql, stuur, true); };
  await ronde();
  assert.equal(mails.length, 0, 'staat al in het rapport');
  bron = [lek('CVE-1'), lek('CVE-2')]; nu = '5.9'; await ronde();
  assert.equal((await meldingen()).length, 0, 'klant had al bijgewerkt');
  nu = '5.8'; await ronde(); await ronde();
  assert.equal(mails.length, 1);
  assert.match(mails[0].tekst, /Formulier, versie 5\.8/);
  assert.doesNotMatch(mails[0].tekst, /CVE-/);
  bron = null; await ronde();
  assert.equal((await meldingen())[0].opgelost_op, null, 'bron onbereikbaar is niet opgelost');
  bron = [lek('CVE-1'), lek('CVE-2')]; nu = '5.9'; await ronde();
  assert.ok((await meldingen())[0].opgelost_op);
});

test('lek: zonder lijst van de laatste check geen meldingen', metDb, async () => {
  await maakSite({ onderdelen: [plugin] });
  await controleerDag(sql, { ...stil, certificaat: async () => null, domeinStand: async () => null, versieNu: async () => null, zoekLekken: async () => [lek('CVE-9')] });
  assert.equal((await meldingen()).length, 0);
});

test('certificaat en domeinnaam: één mail per grens, vernieuwd is opgelost', metDb, async () => {
  await maakSite();
  let cert = { van: over(-81), tot: over(9) }, dom = { status: 'geen-datum', tot: null };
  const meten = { ...stil, certificaat: async () => cert, domeinStand: async () => dom, versieNu: async () => null, zoekLekken: async () => [] };
  const ronde = async () => { await nuAanDeBeurt(); await controleerDag(sql, meten); await verstuurMeldingen(sql, stuur, true); };
  await ronde(); await ronde();
  assert.equal(mails.length, 1);
  cert = { van: over(0), tot: over(90) }; dom = { status: 'opgezegd', tot: null }; await ronde(); await ronde();
  assert.equal(mails.length, 2);
  assert.match(mails[1].tekst, /opgezegd/);
  const open = (await meldingen()).filter((m) => !m.opgelost_op);
  assert.deepEqual(open.map((m) => m.sleutel), ['domein:opgezegd']);
});

test('mail: hapert de verzending, dan gaat hij later alsnog; uitgezet is uitgezet', metDb, async () => {
  await maakSite();
  await sql`insert into hackwijzer.meldingen (website_id, soort, sleutel, titel, detail) values (${site.id}, 'domein', 'd', 't', ${sql.json({ tot: null })})`;
  await verstuurMeldingen(sql, async () => { throw new Error('proef'); }, true);
  await sql`insert into hackwijzer.klant_instellingen (klant_id, waarschuwingen) values (${klant.id}, false)`;
  await verstuurMeldingen(sql, stuur, true);
  assert.equal(mails.length, 0);
  await sql`update hackwijzer.klant_instellingen set waarschuwingen = true where klant_id = ${klant.id}`;
  await verstuurMeldingen(sql, stuur, true); await verstuurMeldingen(sql, stuur, true);
  assert.equal(mails.length, 1);
});

test('mail: één kapot adres houdt de andere klanten niet op', metDb, async () => {
  await maakSite();
  const [k2] = await sql`insert into hackwijzer.klanten (email) values ('kapot@bewaking.test') returning id`;
  const [s2] = await sql`insert into hackwijzer.websites (klant_id, hostnaam, bewijs_code, bewijs_status) values (${k2.id}, 'aaa.test', 'x', 'goed') returning id`;
  for (const id of [s2.id, site.id]) await sql`insert into hackwijzer.meldingen (website_id, soort, sleutel, titel, detail) values (${id}, 'domein', 'd', 't', ${sql.json({ tot: null })})`;
  let pogingen = 0;
  const half = async (m) => { pogingen++; if (m.aan.startsWith('kapot')) throw Object.assign(new Error('mail niet verstuurd (422)'), { status: 422 }); mails.push(m); };
  await verstuurMeldingen(sql, half, true); await verstuurMeldingen(sql, half, true);
  assert.deepEqual([mails.map((m) => m.aan), pogingen], [['jan@bewaking.test'], 2]);
});

test('geen abonnement of geen bewijs: geen bewaking', metDb, async () => {
  await maakSite();
  let n = 0;
  const meten = { isOnline: async () => { n++; return { online: true }; }, eigenNetGoed: async () => true };
  await sql`update hackwijzer.websites set bewijs_status = 'mislukt' where id = ${site.id}`; await controleerOnline(sql, meten);
  await sql`update hackwijzer.websites set bewijs_status = 'goed' where id = ${site.id}`;
  await sql`update hackwijzer.abonnementen set loopt_tot = now() - interval '1 day' where website_id = ${site.id}`; await controleerOnline(sql, meten);
  assert.equal(n, 0);
});

const pagina = (html, url = 'https://voorbeeld.test/') => sporen(html, url);

test('hackalarm: begin is geen nieuws, een vreemd script één mail, "dit klopt" is klaar', metDb, async () => {
  await maakSite({ vingerafdruk: { scripts: ['cdn.oud.nl'] } });
  let nu = pagina('<script src="https://a.eerst.nl/x.js"></script>'), tweede = null;
  const meten = { ...stil, leesSporen: async () => { const r = nu; if (tweede) { nu = tweede; tweede = null; } return r; } };
  const ronde = async () => { await nuAanDeBeurt(); await controleerDag(sql, meten); await verstuurMeldingen(sql, stuur, true); };
  await ronde();
  nu = pagina('<script src="https://b.oud.nl/x.js"></script>'); await ronde();
  assert.equal((await meldingen()).length, 0);
  nu = pagina('<script src="https://x.kwaad.top/x.js"></script>'); tweede = pagina('<p>weer gewoon</p>'); await ronde();
  assert.equal((await meldingen()).length, 0, 'bij de tweede keer kijken weg');
  nu = pagina('<script src="https://x.kwaad.top/x.js"></script>'); await ronde(); await ronde();
  assert.equal(mails.length, 1);
  assert.match(mails[0].onderwerp, /nieuw script/);
  nu = null; await ronde();
  assert.equal((await meldingen())[0].opgelost_op, null, 'niet te lezen is niet opgelost');
  await sql`update hackwijzer.bewaking set goedgekeurd = array['script:kwaad.top'] where website_id = ${site.id}`;
  await sql`update hackwijzer.meldingen set opgelost_op = now() where website_id = ${site.id}`;
  nu = pagina('<script src="https://x.kwaad.top/x.js"></script>'); await ronde();
  assert.equal(mails.length, 1);
  nu = pagina('viagra cialis'); await ronde();
  assert.equal(mails.length, 2);
  assert.match(mails[1].onderwerp, /mogelijk gehackt/);
  nu = pagina('schoon'); await ronde();
  assert.ok((await meldingen()).every((m) => m.opgelost_op));
});

test('google: melding, en weg als Google hem weghaalt', metDb, async () => {
  await maakSite();
  let g = { soorten: ['MALWARE'] }, tijd = Date.now();
  const ronde = async () => {
    await sql`update hackwijzer.bewaking set google_op = null where website_id = ${site.id}`;
    await controleerGoogle(sql, { googleOordeel: async () => g }, tijd += 3600e3);
    await verstuurMeldingen(sql, stuur, true);
  };
  await ronde(); g = null; await ronde();
  assert.equal(mails.length, 1);
  assert.match(mails[0].html, /Advisory provided by Google/);
  assert.equal((await meldingen())[0].opgelost_op, null);
  g = { soorten: [] }; await ronde();
  assert.ok((await meldingen())[0].opgelost_op);
});

test('google: blijft altijd onder het gratis aantal', metDb, async () => {
  assert.ok(31 * DAG / GOOGLE_TUSSENTIJD < 50_000);
  await maakSite();
  let keer = 0, g = { soorten: [] };
  const start = Date.now() + 100 * DAG;
  const vraag = async (na, opnieuw = true) => {
    if (opnieuw) await sql`update hackwijzer.bewaking set google_op = null where website_id = ${site.id}`;
    await controleerGoogle(sql, { googleOordeel: async () => { keer++; return g; } }, start + na);
  };
  await vraag(0); await vraag(30_000); await vraag(64_000);
  assert.equal(keer, 1, 'binnen de tussentijd geen tweede opvraging');
  g = null; await vraag(65_000);
  assert.equal(keer, 2);
  await vraag(65_000 + 5 * 60_000);
  assert.equal(keer, 2, 'na een weigering een langere pauze');
  g = { soorten: [] }; await vraag(3600e3);
  await vraag(2 * 3600e3, false);
  assert.equal(keer, 3, 'dezelfde website pas na 12 uur weer');
});

test('nepsite: alleen namen die er bij het begin nog niet waren', metDb, async () => {
  await maakSite();
  const n = (naam) => ({ naam, mail: true });
  let r = { gevonden: [n('a.nl')], onzeker: ['c.nl'], bekeken: ['a.nl', 'b.nl', 'c.nl'] };
  const ronde = async () => { await sql`update hackwijzer.bewaking set nepsite_op = null`; await nuAanDeBeurt(); await controleerDag(sql, { ...stil, lijkend: async () => r }); await verstuurMeldingen(sql, stuur, true); };
  await ronde();
  r = { ...r, gevonden: [n('a.nl'), n('c.nl')], onzeker: [] }; await ronde();
  assert.equal((await meldingen()).length, 0, 'c was eerst onzeker en telt als begin');
  r = { ...r, gevonden: [n('a.nl'), n('b.nl'), n('c.nl')] }; await ronde(); await ronde();
  assert.deepEqual((await meldingen()).map((m) => m.sleutel), ['nepsite:b.nl']);
  assert.equal(mails.length, 1);
  r = { ...r, gevonden: [], onzeker: ['b.nl'] }; await ronde();
  assert.equal((await meldingen())[0].opgelost_op, null);
  r = { ...r, onzeker: [] }; await ronde();
  assert.ok((await meldingen())[0].opgelost_op);
  r = { ...r, gevonden: [n('b.nl')] }; await ronde();
  assert.equal(mails.length, 1, 'knippert hij aan en uit, dan niet meteen opnieuw');
});

test('gratis maand: één mail vlak voor het einde, en alleen bij de gratis maand', metDb, async () => {
  await maakSite();
  await sql`update hackwijzer.abonnementen set loopt_tot = now() + interval '3 days' where website_id = ${site.id}`;
  await meldEinde(sql, stuur, true);
  assert.equal(mails.length, 0);
  await sql`update hackwijzer.abonnementen set proef = true where website_id = ${site.id}`;
  await meldEinde(sql, stuur, true); await meldEinde(sql, stuur, true);
  assert.equal(mails.length, 1);
  assert.match(mails[0].tekst, /niets afgeschreven/);
});

test('onderdelen uit een oud rapport', () => {
  assert.deepEqual(onderdelenUit({}), []);
  assert.equal(onderdelenUit({ software: [{ naam: 'WordPress', versie: '6.9' }], scripts_versies: [{ naam: 'vue', versie: '3.0.0' }] }).length, 2);
});
