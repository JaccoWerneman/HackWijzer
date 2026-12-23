import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkMail, herstelMail, waarschuwingMail } from '../src/mail.js';

test('de opmaak is in de worker en op de site gelijk', () => {
  const lees = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.equal(lees('../src/mailopmaak.js'), lees('../../web/lib/mailopmaak.js'));
});

test('elke mail heeft platte tekst en opmaak, met dezelfde link', () => {
  const basis = { website_id: 'w1', hostnaam: 'a.nl' };
  const mails = [
    checkMail({ hostnaam: 'a.nl', websiteId: 'w1', cijfer: 'B', w: null, automatisch: false }),
    waarschuwingMail([{ ...basis, soort: 'offline', detail: { sinds: '2026-12-22T10:00:00Z', reden: 'Geen antwoord.' } }]),
    waarschuwingMail([{ ...basis, soort: 'certificaat', detail: { tot: '2099-01-01' } }]),
    waarschuwingMail([{ ...basis, soort: 'domein', detail: {} }]),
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
