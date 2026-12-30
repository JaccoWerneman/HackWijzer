import { test } from 'node:test';
import assert from 'node:assert/strict';
import { codeInHead } from '../src/bewijs.js';
import { bestandslijst, leesVersie, vindScripts, vindWpOnderdelen } from '../src/diep.js';
import { sporen } from '../src/hackalarm.js';
import { heeftWachtwoordveld, tags, zonderScripts } from '../src/html.js';
import { voorproef } from '../src/onderdelen.js';
import { cookieschermElders, detectSoftware, geenEchtePagina, herkenPlatform, mixedContent } from '../src/scan.js';

const lijst = (html) => [...tags(html)].map((t) => [t.naam, { ...t.a }]);

test('tags lezen zoals een browser', () => {
  assert.deepEqual(lijst('<META Name=a content="x > y" content=z><br/><a href = \'/b\' data-x>t</A >'),
    [['meta', { name: 'a', content: 'x > y' }], ['br', {}], ['a', { href: '/b', 'data-x': '' }], ['/a', {}]]);
  assert.deepEqual(lijst('<!-- <p> --><script>"<img src=x>"</script><title><b></title><p>').map((t) => t[0]), ['script', '/script', 'title', '/title', 'p']);
  assert.deepEqual(lijst('a < b <3 <img src="open'), []);
  assert.equal(zonderScripts('a<script src=x>b</script >c<style>d</style>e<script>f').replace(/\s/g, ''), 'ace');
  assert.equal(heeftWachtwoordveld('<input name=a type=Password>'), true);
  assert.equal(heeftWachtwoordveld('<input name=password>'), false);
});

// Het lek van 26-12-2026: een pagina van 1,5 MB hield de scanner bijna drie minuten bezig.
test('een expres gemaakte pagina houdt de scanner niet op', async () => {
  const vol = (s, eind = '') => s.repeat(Math.ceil(1_500_000 / s.length)) + eind;
  const kwaad = ['<', '<!--', '<meta ', '<meta name="generator" ', '<script ', '<script>', '<script src="', "<a href='", '<a ', '<img src=" ', '<link rel=stylesheet ', '<form action="', '<input ', '<style>',
    '</head ', '\n', ' ', '\t', '* ', '"', "'", '="', '<a b=\'"', 'a=', '/', 'jquery.1', '1', '1.', 'url=', '/wp-content/plugins/a/', '&nbsp;', 'eval (', '<title>', 'Version:', 'A', '-', '<meta http-equiv=refresh content="url= '].map((s) => vol(s));
  kwaad.push(`<meta http-equiv=refresh content="${vol('url= ')}">`, `<meta name=generator content="${vol('joomla')}">`, `<script src="/${vol('a-1-')}"></script>`, `<script src="/${vol('/jquery-1.')}"></script>`);
  const code = 'hw-abcdefghijklmnopqrstuvwx';
  const doe = {
    software: (h) => detectSoftware({}, h), platform: (h) => herkenPlatform({}, h), gemengd: (h) => mixedContent(h), voorproef: (h) => voorproef('wordpress', h, 'https://a.nl/'),
    pagina: (h) => geenEchtePagina(200, {}, h), sporen: (h) => sporen(h, 'https://a.nl/'), bewijs: (h) => codeInHead(h, code), veld: heeftWachtwoordveld,
    plugin: (h) => leesVersie('plugin', h), thema: (h) => leesVersie('theme', h), bestanden: (h) => { for (const [, , klopt] of bestandslijst('a.nl')) klopt(h); },
  };
  for (const h of kwaad) {
    for (const [naam, fn] of Object.entries(doe)) {
      const t = performance.now();
      await fn(h);
      const ms = performance.now() - t;
      assert.ok(ms < 1500, `${naam} deed ${Math.round(ms)} ms over ${JSON.stringify(h.slice(0, 40))}`);
    }
  }
});

test('een vreemd scriptadres laat de scan niet mislukken', () => {
  const s = vindScripts('<script src="/%ff/%zz.js"></script><script src="http://["></script><script src="data:,x"></script><script src="https://b.nl/jquery-3.4.0.js"></script>', 'https://a.nl/');
  assert.deepEqual(s, { libs: [{ naam: 'jquery', versie: '3.4.0' }], partijen: ['b.nl'] });
  assert.deepEqual(vindScripts('<script>document.write("<script src=\\"https://kwaad.top/a.js\\"><\\/script>")</script>', 'https://a.nl/').partijen, ['kwaad.top']);
});

test('nooit meer dan 200 plugins of partijen', () => {
  const veel = Array.from({ length: 900 }, (_, i) => `<script src="https://p${i}.nl/wp-content/plugins/x${i}/a.js"></script>`).join('');
  assert.equal(vindWpOnderdelen(veel).length, 200);
  assert.equal(vindScripts(veel, 'https://a.nl/').partijen.length, 200);
});

test('versie van een plugin of thema', () => {
  assert.equal(leesVersie('plugin', '=== X ===\nStable tag: 5.8.1\n'), '5.8.1');
  assert.equal(leesVersie('theme', '/*\nTheme Name: X\n * Version: v2.1\n*/'), '2.1');
});

test('bewijs verstopt in een andere tag telt niet', () => {
  const c = 'hw-abcdefghijklmnopqrstuvwx';
  assert.equal(codeInHead(`<head><meta name="description" content="x > <meta name=hackwijzer-bewijs content=${c}>"></head>`, c), false);
  assert.equal(codeInHead(`<head><title><meta name=hackwijzer-bewijs content=${c}></title></head>`, c), false);
});

test('gemengde inhoud: alleen wat de browser echt via http ophaalt', () => {
  const img = '<img alt="a" src="http://a.nl/x.jpg">';
  assert.deepEqual(mixedContent(img), ['http://a.nl/x.jpg']);
  assert.deepEqual(mixedContent('<link href="http://a.nl/x.css" rel="stylesheet">'), ['http://a.nl/x.css']);
  assert.deepEqual(mixedContent('<link rel="profile" href="http://gmpg.org/xfn/11"><a href="http://a.nl">x</a>'), []);
  assert.deepEqual(mixedContent(`<!-- ${img} --><script>var x='${img}'</script>`), []);
  assert.deepEqual(mixedContent(img, 'upgrade-insecure-requests'), []);
  assert.deepEqual(mixedContent(`<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">${img}`), []);
});

test('geen cijfer voor een foutpagina of een firewall', () => {
  assert.equal(geenEchtePagina(200, {}, '<h1>Bakker</h1>'), null);
  assert.match(geenEchtePagina(403, {}, ''), /houdt onze scanner tegen/);
  assert.match(geenEchtePagina(503, { 'cf-mitigated': 'challenge' }, ''), /houdt onze scanner tegen/);
  assert.match(geenEchtePagina(202, {}, '<meta http-equiv="refresh" content="0;/.well-known/sgcaptcha/?r=x">'), /houdt onze scanner tegen/);
  assert.match(geenEchtePagina(202, {}, '<title></title>'), /houdt onze scanner tegen/); // zo antwoordt booking.com
  assert.match(geenEchtePagina(403, {}, '<p>Your location (DE) has been disallowed.</p>'), /bepaalde landen/);
  assert.match(geenEchtePagina(405, { 'x-amzn-waf-action': 'captcha' }, ''), /AWS WAF, code 405/);
  assert.match(geenEchtePagina(403, { server: 'cloudflare' }, ''), /Cloudflare, code 403/);
  assert.match(geenEchtePagina(403, { server: 'nginx' }, ''), /tegen \(code 403\)/);
  assert.match(geenEchtePagina(401, {}, ''), /wachtwoord/);
  assert.match(geenEchtePagina(502, {}, ''), /foutmelding \(502\)/);
  assert.match(geenEchtePagina(404, {}, ''), /404/);
});

test('geen cijfer voor een cookiescherm op een ander domein', () => {
  assert.equal(cookieschermElders('nu.nl', 'https://myprivacy.dpgmedia.nl/consent?siteKey=x'), true);
  assert.equal(cookieschermElders('nu.nl', 'https://www.nu.nl/consent'), false);
  assert.equal(cookieschermElders('feyenoord.nl', 'https://www.feyenoord.com/nl'), false);
  assert.equal(cookieschermElders('a.nl', 'https://www.b.nl/consenting-adults'), false);
});
