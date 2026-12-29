import { test } from 'node:test';
import assert from 'node:assert/strict';
import { badgeBericht, badgeCode } from '../lib/badge-beeld.ts';

test('badgecode opent buiten een iframe en telt niet als zoeklink', () => {
  const code = badgeCode('winkel.test');
  assert.match(code, /target="_blank"/);
  assert.match(code, /rel="nofollow noopener"/);
});

test('bericht voor de webbouwer bevat de hele code', () => {
  assert.ok(badgeBericht('winkel.test', 'B').includes(badgeCode('winkel.test')));
});
