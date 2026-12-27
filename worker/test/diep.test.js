import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kernLek, raakt } from '../src/lekken.js';
import { codeInHead } from '../src/bewijs.js';
import { bestandslijst, herkenPlatform, lijkendeNamen, telSpf, vindScripts, vindWpOnderdelen, wijzigingen } from '../src/diep.js';
import { caaMist } from '../src/scan.js';
import { CATALOG, GROUPS } from '../src/catalog.js';
import { checkMail } from '../src/mail.js';

test('versiebereik van een lek', () => {
  assert.equal(raakt('2.9', { max_operator: 'lt', max_version: '2.10' }), true); // geen tekstvergelijking
  assert.equal(raakt('2.10', { max_operator: 'lt', max_version: '2.10' }), false);
  assert.equal(raakt('2.10', { max_operator: 'le', max_version: '2.10' }), true);
  assert.equal(raakt('1.0', { min_operator: 'ge', min_version: '1.5', max_operator: 'lt', max_version: '2.0' }), false);
  assert.equal(raakt('1.0', {}), false); // zonder grenzen geen oordeel
});

test('bewijs alleen als meta-tag in de head', () => {
  const c = 'hw-abcdefghijklmnopqrstuvwx';
  const t = `<meta name="hackwijzer-bewijs" content="${c}">`;
  assert.equal(codeInHead(`<html><head>${t}</head><body></body>`, c), true);
  assert.equal(codeInHead(`<html><head><title>x</title></head><body>${t}</body>`, c), false);
  assert.equal(codeInHead(`<html><head><!-- ${t} --></head><body>`, c), false);
  assert.equal(codeInHead(`<html><head><script>var a='${t}'</script></head><body>`, c), false);
  assert.equal(codeInHead(`<html><head>${t}</head>`, c + 'x'), false);
  assert.equal(codeInHead(t, c), false);
});

test('bestanden worden aan hun inhoud herkend, niet aan een 200', () => {
  const nietGevonden = '<!doctype html><html><head><title>Pagina niet gevonden</title></head><body>Oeps. DB_NAME = PATH=</body></html>';
  for (const [pad, , klopt] of bestandslijst('www.voorbeeld.nl')) assert.equal(klopt(nietGevonden), false, pad);
  const zoek = (p) => bestandslijst('www.voorbeeld.nl').find((x) => x[0] === p)[2];
  assert.equal(zoek('/.env')('APP_ENV=production\nDB_PASSWORD=x'), true);
  assert.equal(zoek('/.git/HEAD')('ref: refs/heads/main\n'), true);
  assert.equal(zoek('/voorbeeld.sql')('-- MySQL dump 10.13\nCREATE TABLE x'), true);
  assert.equal(zoek('/voorbeeld.nl.zip')('PK\u0003\u0004abc'), true);
});

test('onderdelen, scripts en platform herkennen', () => {
  const html = `<link href="/wp-content/themes/astra/style.css?ver=4.1"><script src="https://a.nl/wp-content/plugins/contact-form-7/includes/js/index.js?ver=5.8"></script>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@4.3.1/dist/js/bootstrap.min.js"></script><script src="/js/jquery-3.4.0.min.js"></script><script src="/x%zz.js"></script>`;
  assert.deepEqual(vindWpOnderdelen(html).map((o) => o.soort + ':' + o.slug), ['theme:astra', 'plugin:contact-form-7']);
  const s = vindScripts(html, 'https://a.nl/');
  assert.deepEqual(s.libs, [{ naam: 'bootstrap', versie: '4.3.1' }, { naam: 'jquery', versie: '3.4.0' }]);
  assert.deepEqual(s.partijen, ['cdn.jsdelivr.net']);
  assert.deepEqual(herkenPlatform({ server: 'LiteSpeed' }, html), { cms: 'wordpress', server: 'litespeed', via_cloudflare: false });
});

test('SPF-verwijzingen tellen, ook bij een kringverwijzing', async () => {
  const dns = { 'a.nl': ['v=spf1 include:b.nl mx ~all'], 'b.nl': ['v=spf1 include:a.nl a -all'] };
  assert.equal(await telSpf('v=spf1 include:a.nl ip4:1.2.3.4 ~all', async (d) => dns[d]), 5);
});

test('lijkende namen', () => {
  const l = lijkendeNamen('bakkerijjansen.nl');
  assert.ok(l.includes('bakkerijjansen.com') && l.includes('bakkerjjansen.nl') && !l.includes('bakkerijjansen.nl') && l.length <= 60);
  assert.ok(lijkendeNamen('kpn.nl').every((d) => !/^(kn|pkn|pn)\.nl$/.test(d)));
});

test('wijzigingen: wat we niet konden meten is niet opgelost, en later niet nieuw', () => {
  const f = { sleutel: 'dns.dnssec', titel: 'x', ernst: 'laag', groep: 'dns' };
  const met = { meta: { gescand_op: '' }, findings: [f] }, zonder = { meta: { gescand_op: '', niet_gemeten: ['dns.dnssec'] }, findings: [] };
  assert.deepEqual(wijzigingen(met, zonder).opgelost, []);
  assert.deepEqual(wijzigingen(zonder, met).nieuw, []);
  assert.equal(wijzigingen(met, { meta: { gescand_op: '' }, findings: [] }).opgelost.length, 1);
});

test('wijzigingen: niet gecontroleerd is niet opgelost', () => {
  const f = (sleutel, groep) => ({ sleutel, groep, titel: sleutel, ok: false, ernst: 'hoog' });
  const oud = { cijfer: 'D', punten: 60, findings: [f('plugins.lek', 'plugins'), f('redirect.geen', 'verbinding')], meta: { vingerafdruk: { scripts: ['a.nl'], mx: ['m1'], ns: null } } };
  const nieuw = { cijfer: 'C', punten: 75, findings: [f('hsts.ontbreekt', 'verbinding')], meta: { niet_gecontroleerd: [{ groepen: ['plugins'] }], vingerafdruk: { scripts: ['a.nl', 'evil.example'], mx: ['m2'], ns: ['n'] } } };
  const w = wijzigingen(oud, nieuw);
  assert.deepEqual(w.opgelost.map((x) => x.sleutel), ['redirect.geen']);
  assert.deepEqual(w.nieuw.map((x) => x.sleutel), ['hsts.ontbreekt']);
  assert.deepEqual(w.scripts_erbij, ['evil.example']);
  assert.equal(w.mail_gewijzigd, true);
  assert.equal(w.dns_gewijzigd, false); // vorige keer niet gemeten
  assert.match(checkMail({ hostnaam: 'a.nl', websiteId: 'x', cijfer: 'C', w, automatisch: true }).onderwerp, /1 nieuw punt/);
});

test('catalogus is compleet', () => {
  for (const [k, c] of Object.entries(CATALOG)) {
    assert.ok(GROUPS[c.groep], k);
    if (!c.ok) assert.ok(c.titel && c.uitleg && c.oplossing && c.ernst, k);
  }
});

test('lek in WordPress zelf krijgt de omschrijving van de bron als titel', () => {
  const l = kernLek({ name: '6.4.1', source: [{ id: 'CVE-2025-1', description: '[en] Iets met XSS.' }], impact: { cvss: { score: '5.9' } } });
  assert.deepEqual([l.titel, l.cve, l.score], ['Iets met XSS.', 'CVE-2025-1', 5.9]);
  assert.equal(kernLek({ name: '6.4.1', source: [], impact: [] }).titel, '6.4.1');
});

test('CAA-record dat Shopify blokkeert wordt herkend', () => {
  const le = { critical: 0, issue: 'letsencrypt.org' };
  assert.deepEqual(caaMist([le], 'shopify'), { mist: ['pki.goog', 'ssl.com'], nu: ['letsencrypt.org'] });
  assert.equal(caaMist([le, { critical: 0, issue: 'pki.goog; cansignhttpexchanges=yes' }, { critical: 0, issue: 'ssl.com' }], 'shopify'), null);
  // Een lege waarde (;) blokkeert iedereen; alleen iodef beperkt niets; bij andere platforms weten we het niet zeker.
  assert.deepEqual(caaMist([{ critical: 0, issue: ';' }], 'shopify').nu, []);
  assert.equal(caaMist([{ critical: 0, iodef: 'mailto:a@b.nl' }], 'shopify'), null);
  assert.equal(caaMist([le], 'wordpress'), null);
  assert.equal(caaMist([], 'shopify'), null);
});
