import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBlockedIp, normalizeHost } from '../src/safety.js';
import { grade } from '../src/grade.js';
import { checkCookies, detectSoftware, domeinGegevens, hstsDuur, oordeelSpf, phpMinimum, wpVerouderd, wwwVariant, oordeelWww } from '../src/scan.js';

test('interne adressen worden geweigerd', () => {
  for (const ip of ['10.1.2.3', '127.0.0.1', '192.168.1.1', '172.20.0.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:10.0.0.1', '100.64.1.1', '0.0.0.0',
    '::ffff:7f00:1', '0:0:0:0:0:ffff:a00:1', '::', 'fe80::1', 'ff02::1', '64:ff9b::a00:1', '2002:a00:1::1', '2001::1', '2001:db8::1', '2001:0db8::1'])
    assert.equal(isBlockedIp(ip), true, ip);
  for (const ip of ['8.8.8.8', '185.199.108.153', '2606:4700::1111', '2001:4860:4860::8888', '2a01:7c8::1', '::ffff:8.8.8.8'])
    assert.equal(isBlockedIp(ip), false, ip);
});

test('hostnamen worden netjes gemaakt', () => {
  assert.equal(normalizeHost('  Https://WWW.Voorbeeld.nl/pagina?x=1 '), 'www.voorbeeld.nl');
  assert.equal(normalizeHost('voorbeeld.nl'), 'voorbeeld.nl');
  for (const bad of ['', 'localhost', '127.0.0.1', 'ftp://a.nl', 'a.nl:8080', 'printer.local', 'hackwijzer.nl', 'x'])
    assert.throws(() => normalizeHost(bad), bad);
});

test('cijfer met plafonds', () => {
  assert.deepEqual(grade([]), { punten: 100, cijfer: 'A' });
  assert.equal(grade([{ aftrek: 15 }]).cijfer, 'B');
  assert.equal(grade([{ aftrek: 5, plafond: 'F' }]).cijfer, 'F');
  assert.equal(grade([{ aftrek: 10, plafond: 'C' }]).cijfer, 'C');
  assert.equal(grade([{ aftrek: 60 }]).cijfer, 'F');
  // headers samen hooguit 12 punten
  const h = [8, 5, 4, 2, 1, 5].map((aftrek) => ({ groep: 'headers', aftrek }));
  assert.deepEqual(grade(h), { punten: 88, cijfer: 'B' });
  assert.equal(grade([...h, { groep: 'verbinding', aftrek: 8 }]).punten, 80);
});

test('verouderde software wordt herkend', async () => {
  const r = await detectSoftware({ 'x-powered-by': 'PHP/7.4.33', server: 'Apache/2.4.41 (Ubuntu)' },
    '<script src="/js/jquery-1.12.4.min.js"></script>');
  assert.equal(r.outdated.length, 2);
  assert.equal(r.versionVisible, true);
  const ok = await detectSoftware({ server: 'nginx' }, '<script src="/js/jquery-3.7.1.min.js"></script>');
  assert.equal(ok.outdated.length, 0);
  assert.equal(ok.versionVisible, false);
});

test('met en zonder www', () => {
  assert.equal(wwwVariant('voorbeeld.nl'), 'www.voorbeeld.nl');
  assert.equal(wwwVariant('www.voorbeeld.nl'), 'voorbeeld.nl');
  assert.equal(wwwVariant('shop.voorbeeld.nl'), null);
  const goed = { ok: true, authorized: true };
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: goed, eindHost: 'a.nl', hoofdHost: 'a.nl' })[0], 'www.ok');
  assert.equal(oordeelWww({ alt: 'a.nl', altTls: goed, eindHost: 'www.a.nl', hoofdHost: 'www.a.nl' })[0], 'www.ok');
  assert.equal(oordeelWww({ host: 'www.a.nl', alt: 'a.nl', altTls: goed, eindHost: 'a.nl', hoofdHost: 'a.nl' })[1], 'www.a.nl stuurt door naar a.nl.');
  // gescand zonder www, maar de site woont op www: de www-variant is dan het hoofdadres
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: goed, eindHost: 'www.a.nl', hoofdHost: 'www.a.nl' })[0], 'www.ok');
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: goed, eindHost: 'www.a.nl', hoofdHost: 'a.nl' })[0], 'www.dubbel');
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: { ok: true, authorized: false, authError: 'ERR_TLS_CERT_ALTNAME_INVALID' }, eindHost: 'a.nl', hoofdHost: 'a.nl' })[0], 'www.cert');
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: goed, eindHost: null, hoofdHost: 'a.nl' }), null);
  assert.equal(oordeelWww({ alt: 'www.a.nl', altTls: goed, eindHost: 'ander.nl', hoofdHost: 'a.nl' }), null);
});

test('WordPress: vorige hoofdversie met de laatste update telt als bij', () => {
  const offers = ['7.2', '7.2', '7.1.5', '7.0.9', '6.9.12'];
  for (const v of ['7.2', '7.2.1', '7.3', '7.1.5']) assert.equal(wpVerouderd(v, offers), false, v);
  for (const v of ['7.1.4', '7.1', '7.0.9', '6.9.12', '5.2.21']) assert.equal(wpVerouderd(v, offers), true, v);
  assert.equal(wpVerouderd('6.0', []), false);
  // Ook in de nieuwste reeks telt een gemiste update mee.
  assert.equal(wpVerouderd('7.2', ['7.2.1', '7.2', '7.1.6']), true);
  assert.equal(wpVerouderd('7.2.1', ['7.2.1', '7.2', '7.1.6']), false);
});

test('een subdomein gebruikt de mail- en DNS-instellingen van het hoofddomein', async () => {
  const dns = { 'a.nl': ['v=spf1 -all'], '_dmarc.a.nl': ['v=DMARC1; p=reject'], 'mail.a.nl': ['v=spf1 mx -all'] };
  const haal = { haalTxt: async (n) => dns[n] || [], haalDnssec: async (d) => d === 'a.nl', haalCaa: async (d) => (d === 'a.nl' ? [{ issue: 'letsencrypt.org' }] : []) };
  const s = await domeinGegevens('shop.a.nl', haal);
  assert.deepEqual([s.spfTxt, s.dmarcTxt, s.dnssec, s.caa.length], [dns['a.nl'], dns['_dmarc.a.nl'], true, 1]);
  assert.deepEqual((await domeinGegevens('mail.a.nl', haal)).spfTxt, dns['mail.a.nl']);
  assert.deepEqual((await domeinGegevens('b.nl', haal)).spfTxt, []);
  assert.deepEqual(await domeinGegevens('winkel.myshopify.com', haal), {});
});

test('WordPress in een zin zonder versienummer is geen versie', async () => {
  const r = await detectSoftware({}, '<meta name="generator" content="Powered by een plugin voor WordPress.">');
  assert.equal(r.outdated.length, 0);
  assert.equal(r.found.some((f) => f.naam === 'WordPress'), false);
});

test('WordPress wordt ook gevonden na de tag van een sliderplugin', async () => {
  const r = await detectSoftware({}, '<meta name="generator" content="Powered by een slider voor WordPress."><meta content="WordPress 5.2.21" name="generator">');
  assert.equal(r.found.find((f) => f.naam === 'WordPress')?.versie, '5.2.21');
});

test('cookies: gewiste en CSRF-cookies tellen niet mee', () => {
  assert.deepEqual(checkCookies(['sessie=; Max-Age=0', 'login=x; Expires=Thu, 01 Jan 1970 00:00:00 GMT', 'XSRF-TOKEN=a; Secure; SameSite=Lax']), []);
  assert.deepEqual(checkCookies(['PHPSESSID=a; Secure; SameSite=Lax', 'taal=nl; Max-Age=60; Secure']), ['PHPSESSID (mist HttpOnly)', 'taal (mist SameSite)']);
});

test('HSTS met aanhalingstekens', () => {
  assert.equal(hstsDuur('max-age="31536000"; includeSubDomains'), 31536000);
  assert.equal(hstsDuur('Max-Age = 300'), 300);
  assert.equal(hstsDuur('includeSubDomains'), 0);
});

test('SPF: geen, dubbel, open of goed', () => {
  const o = (...r) => oordeelSpf(r)[0];
  assert.equal(o('iets anders', 'v=spf10 -all'), 'mail.spf');
  assert.equal(o('v=spf1 mx -all', 'v=spf1 a ~all'), 'mail.spf-dubbel');
  assert.equal(o('v=spf1 mx +all'), 'mail.spf-open');
  assert.equal(o('v=spf1 mx ~all'), 'mail.spf.ok');
  assert.equal(o('v=spf1 redirect=_spf.a.nl'), 'mail.spf.ok');
});

test('PHP: schuift elk jaar vanzelf op', () => {
  assert.equal(phpMinimum(Date.UTC(2026, 11, 31)), '8.2');
  assert.equal(phpMinimum(Date.UTC(2027, 0, 1)), '8.3');
  assert.equal(phpMinimum(Date.UTC(2040, 0, 1)), '8.5');
});

test('jQuery: ver= van een thema is niet de versie van jQuery', async () => {
  const oud = async (html) => (await detectSoftware({}, html)).outdated.length;
  assert.equal(await oud('<script src="/wp-content/themes/x/jquery.js?ver=1.0.0"></script>'), 0);
  assert.equal(await oud('<script src="/wp-includes/js/jquery/jquery.min.js?ver=1.12.4"></script>'), 1);
  assert.equal(await oud('<script src="https://ajax.googleapis.com/ajax/libs/jquery/2.2.4/jquery.min.js"></script>'), 1);
});
