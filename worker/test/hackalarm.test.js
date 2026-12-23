import { test } from 'node:test';
import assert from 'node:assert/strict';
import { beoordeel, hoofdnaam, sporen } from '../src/hackalarm.js';
import { voorproef } from '../src/onderdelen.js';

const U = 'https://a.nl/';
const schoon = sporen('<script src="https://cdn.boekingen.nl/x.js"></script><p>Brood</p>', U);
const sleutels = (html, url = U, basis = schoon) => beoordeel('a.nl', basis, sporen(html, url)).map((v) => v.sleutel);

test('hoofdnaam', () => {
  assert.equal(hoofdnaam('cdn.dienst.nl'), 'dienst.nl');
  assert.equal(hoofdnaam('www.shop.co.uk'), 'shop.co.uk');
  assert.equal(hoofdnaam('d111.cloudfront.net'), 'd111.cloudfront.net');
});

test('gewone veranderingen geven geen alarm', () => {
  assert.deepEqual(sleutels('<script src="https://www.boekingen.nl/y.js"></script><script src="https://www.googletagmanager.com/gtag.js"></script><script src="/eigen.js"></script>'), []);
  assert.deepEqual(sleutels('<p>Specialist, onze specialisten. Gokkasten uit 1950 te koop</p>'), [], 'één woord is te weinig');
  assert.deepEqual(sleutels('<p>hoi</p>', 'https://www.a.nl/nl/'), []);
});

test('vreemde inhoud wel', () => {
  assert.deepEqual(sleutels('<script src="https://cdn.kwaad.top/a.js"></script>'), ['script:kwaad.top']);
  assert.deepEqual(sleutels('<div style="display:none"><a href="/slot-gacor">x</a> Judi Online</div>'), ['woorden:gokken']);
  assert.deepEqual(sleutels('<p>x</p>', 'https://win.kwaad.top/?a=1'), ['doorverwijzing:kwaad.top']);
  assert.deepEqual(sleutels('<meta http-equiv="refresh" content="0; url=https://kwaad.top/">'), ['doorverwijzing:kwaad.top']);
  assert.deepEqual(sleutels('<script>eval(atob("eA=="))</script>'), ['verstopt']);
  assert.deepEqual(sleutels(`<p>${'これは'.repeat(20)}</p>`), ['japans']);
});

test('wat er aan het begin al was, is geen alarm', () => {
  const apotheek = sporen('viagra cialis', U);
  assert.deepEqual(sleutels('viagra cialis', U, apotheek), []);
  assert.deepEqual(sleutels('<p>x</p>', 'https://ander.nl/', { ...schoon, eind: 'ander.nl' }), []);
});

test('voorproef: alleen aantallen', () => {
  const v = voorproef('wordpress', '<link href="/wp-content/plugins/geheim-formulier/a.css"><link href="/wp-content/themes/astra/s.css"><script src="https://b.nl/x.js"></script>', U);
  assert.deepEqual(v, { cms: 'wordpress', plugins: 1, themas: 1, partijen: 1 });
});
