import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import { inDraad } from '../src/draad.js';
import { UserError } from '../src/safety.js';

const maak = () => new Worker('require("node:worker_threads").parentPort.on("message", () => { /(a+)+$/.test("a".repeat(60) + "b"); });', { eval: true });

test('een vastgelopen draad stopt echt, en de rest loopt door', async () => {
  let tikken = 0;
  const klok = setInterval(() => tikken++, 20);
  await assert.rejects(inDraad('x', null, { maxMs: 600, maak }), /duurde te lang/);
  const stop = new AbortController();
  setTimeout(() => stop.abort(), 200);
  await assert.rejects(inDraad('x', null, { maxMs: 60_000, maak, signal: stop.signal }), /Afgebroken/);
  clearInterval(klok);
  assert.ok(tikken > 20, `${tikken} tikken`);
});

test('uitleg voor de bezoeker komt heel over, en een draad is opnieuw te gebruiken', async () => {
  for (let i = 0; i < 3; i++) {
    await assert.rejects(inDraad('gratis', 'localhost', { maxMs: 20_000 }), (e) => e instanceof UserError && /intern netwerk/.test(e.message));
  }
  assert.equal((await inDraad('bewijs', { host: 'a.nl', code: 'fout' }, { maxMs: 20_000 })).ok, false);
});
