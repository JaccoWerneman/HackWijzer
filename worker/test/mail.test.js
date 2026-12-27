import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkMail, herscanMail, herstelMail, proefEindeMail, waarschuwingMail } from '../src/mail.js';

test('de opmaak is in de worker en op de site gelijk', () => {
  const lees = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.equal(lees('../src/mailopmaak.js'), lees('../../web/lib/mailopmaak.js'));
});

test('de storingscontrole herkent de foutteksten van de scanner', () => {
  const lees = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  const teksten = [...lees('../../web/lib/storing.ts').match(/EIGEN_FOUT = \[(.+)\]/)[1].matchAll(/'([^']+)%'/g)].map((m) => m[1]);
  assert.equal(teksten.length, 2);
  const bron = lees('../src/index.js') + lees('../../db/001_init.sql');
  for (const t of teksten) assert.ok(bron.includes(t), t);
});

test('elke mail heeft platte tekst en opmaak, met dezelfde link', () => {
  const basis = { website_id: 'w1', hostnaam: 'a.nl' };
  const mails = [
    checkMail({ hostnaam: 'a.nl', websiteId: 'w1', cijfer: 'B', w: null, automatisch: false }),
    waarschuwingMail([{ ...basis, soort: 'offline', detail: { sinds: '2026-12-22T10:00:00Z', reden: 'Geen antwoord.' } }]),
    waarschuwingMail([{ ...basis, soort: 'certificaat', detail: { tot: '2099-01-01' } }]),
    waarschuwingMail([{ ...basis, soort: 'domein', detail: {} }]),
    waarschuwingMail([{ ...basis, soort: 'nepsite', detail: { naam: 'aa.nl', mail: false } }]),
    ...[{ wat: 'script', naam: 'b.nl' }, { wat: 'doorverwijzing', naam: 'b.nl' }, { wat: 'woorden', woorden: ['x', 'y'] }, { wat: 'japans' }, { wat: 'verstopt' }, { wat: 'google' }]
      .map((detail) => waarschuwingMail([{ ...basis, soort: 'gehackt', titel: 'Titel', detail }])),
    proefEindeMail({ ...basis, loopt_tot: '2027-01-22' }),
    herstelMail([{ ...basis, opgelost_op: '2026-12-22T11:00:00Z', detail: { sinds: '2026-12-22T10:00:00Z' } }]),
  ];
  for (const m of mails) {
    assert.match(m.tekst, /https:\/\/hackwijzer\.nl\/account\/website\/w1/);
    assert.match(m.html, /href="https:\/\/hackwijzer\.nl\/account\/website\/w1"/);
    assert.doesNotMatch(m.tekst + m.html, /undefined|null|NaN|\[object/);
  }
});

test('tekst van een gescande site kan geen HTML in de mail zetten', () => {
  const m = waarschuwingMail([{ website_id: 'w1', hostnaam: 'a.nl', soort: 'lek', detail: { soort: 'plugin', slug: 'x', naam: '<img src=x onerror=alert(1)>', versie: '"><a href=//kwaad.test>', lek: { onopgelost: false } } }]);
  assert.doesNotMatch(m.html, /<img src=x|<a href=\/\/kwaad/);
});

test('de maandelijkse herscan noemt oud en nieuw cijfer en heeft een afmeldlink', () => {
  for (const [was, cijfer, kop] of [['B', 'D', 'gedaald'], ['D', 'A', 'gestegen']]) {
    const m = herscanMail({ hostnaam: 'a.nl', scanId: 's1', was, cijfer, token: 'tok' });
    assert.equal(m.onderwerp, `a.nl: je cijfer ging van ${was} naar ${cijfer}`);
    assert.match(m.html, new RegExp(`Je cijfer is ${kop}`));
    assert.match(m.tekst, /\/rapport\/s1/);
    assert.match(m.tekst, /\/herscan\/afmelden\/tok/);
    assert.equal(m.afmelden, 'https://hackwijzer.nl/api/herscan/afmelden?code=tok');
  }
});
