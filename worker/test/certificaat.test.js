import { test } from 'node:test';
import assert from 'node:assert/strict';
import { X509Certificate } from 'node:crypto';
import { beoordeelKeten, verlooptBijna } from '../src/certificaat.js';
import { tlsZeker } from '../src/scan.js';

// Alleen voor deze test gemaakt, 100 jaar geldig: wortel > tussencertificaat > keten.test.
const WORTEL = `-----BEGIN CERTIFICATE-----
MIIBgDCCASegAwIBAgIUD/tIrunbXA7svtWqtDnZsG29f2MwCgYIKoZIzj0EAwIw
FTETMBEGA1UEAwwKVGVzdHdvcnRlbDAgFw0yNjEyMjcxMzA0MjZaGA8yMTI2MTIw
MzEzMDQyNlowFTETMBEGA1UEAwwKVGVzdHdvcnRlbDBZMBMGByqGSM49AgEGCCqG
SM49AwEHA0IABHV4LYL/owv2+Co7XGbbbxZqyO8bpwQEYF2KckxYJu4VGj+YXCp7
nuWUKinefVmBKNxlypbTyPlZO98nL/9CYz+jUzBRMB0GA1UdDgQWBBQLtmjla0cD
Qe/tZTxP9F89znNtJzAfBgNVHSMEGDAWgBQLtmjla0cDQe/tZTxP9F89znNtJzAP
BgNVHRMBAf8EBTADAQH/MAoGCCqGSM49BAMCA0cAMEQCIA44xDQaCV+DowdZxF6U
LysfcqgF3AknATQqcu0yTlTCAiBRe38+t+GJgy39OUAlIN5F7xoPBvvAHsIvjHD4
Psg7lA==
-----END CERTIFICATE-----`;
const TUSSEN = `-----BEGIN CERTIFICATE-----
MIIBkDCCATegAwIBAgIUYpXb46mObhr68T08qJ1onHHdT88wCgYIKoZIzj0EAwIw
FTETMBEGA1UEAwwKVGVzdHdvcnRlbDAgFw0yNjEyMjcxMzA0MjZaGA8yMTI2MTIw
MzEzMDQyNlowFTETMBEGA1UEAwwKVGVzdHR1c3NlbjBZMBMGByqGSM49AgEGCCqG
SM49AwEHA0IABD4i1h+1XDu0y7u55xAm3PbOvsV5D6c60vWD8no7cCuOfMhQ6pCy
aiDp31+8yUkUyHl2rwmPd5tDZ/qJoZI1/4ijYzBhMA8GA1UdEwEB/wQFMAMBAf8w
DgYDVR0PAQH/BAQDAgIEMB0GA1UdDgQWBBSOFzYC6n/QBVUXdJlFBjQ/qXoMMDAf
BgNVHSMEGDAWgBQLtmjla0cDQe/tZTxP9F89znNtJzAKBggqhkjOPQQDAgNHADBE
AiB+ZRPlFJJr4bmkxv0PgOpyfTqIkHSNFPLexo24eXt/KAIgTmDSQ5H39kn0imPr
JWMoIjQfgEJxSCqSjLgiVxk9dCw=
-----END CERTIFICATE-----`;
const SITE = `-----BEGIN CERTIFICATE-----
MIIBwjCCAWegAwIBAgIUBUgTzNxfZsTzKGhQV4k+0sFLvfYwCgYIKoZIzj0EAwIw
FTETMBEGA1UEAwwKVGVzdHR1c3NlbjAgFw0yNjEyMjcxMzA0MjZaGA8yMTI2MTIw
MzEzMDQyNlowFTETMBEGA1UEAwwKa2V0ZW4udGVzdDBZMBMGByqGSM49AgEGCCqG
SM49AwEHA0IABH3TQu23mPjtHs+rZEgVuP9ov2YWlEDAGssifQ5u3yurNhAkt6ag
XLv3oLKSj+1h13zk6oVP/Ktv1IS8v8CwVEajgZIwgY8wFQYDVR0RBA4wDIIKa2V0
ZW4udGVzdDA2BggrBgEFBQcBAQQqMCgwJgYIKwYBBQUHMAKGGmh0dHA6Ly91aXRn
ZXZlci50ZXN0L2kuY3J0MB0GA1UdDgQWBBQ1oNBshkY+J9rp3jaFNZpB1lE8KDAf
BgNVHSMEGDAWgBSOFzYC6n/QBVUXdJlFBjQ/qXoMMDAKBggqhkjOPQQDAgNJADBG
AiEAovihdQZb3aCZ5FXCzeGlrsKxf0SwFe1Kj3SJ8ZllcBcCIQC3FrFi8UXME294
5Ou95cKYz5UXQsa5XN68tQ6qlFCN6A==
-----END CERTIFICATE-----`;

const roots = [new X509Certificate(WORTEL)];
const probe = { authError: 'UNABLE_TO_VERIFY_LEAF_SIGNATURE', cert: new X509Certificate(SITE).toLegacyObject() };
const haal = async (url) => {
  assert.equal(url, 'http://uitgever.test/i.crt');
  return { status: 200, body: new X509Certificate(TUSSEN).raw };
};

test('een ontbrekend tussencertificaat is geen ongeldig certificaat', async () => {
  assert.equal(await beoordeelKeten('keten.test', probe, { haal, roots }), 'keten');
});

test('ongeldig blijft ongeldig', async () => {
  assert.equal(await beoordeelKeten('ander.test', probe, { haal, roots }), 'ongeldig', 'andere naam');
  assert.equal(await beoordeelKeten('keten.test', probe, { haal, roots: [] }), 'ongeldig', 'onbekende uitgever');
  assert.equal(await beoordeelKeten('keten.test', { ...probe, authError: 'DEPTH_ZERO_SELF_SIGNED_CERT' }, { haal, roots }), 'ongeldig', 'zelf gemaakt');
});

test('geen oordeel als de uitgever nu niet bereikbaar is', async () => {
  assert.equal(await beoordeelKeten('keten.test', probe, { haal: async () => { throw new Error('timeout'); }, roots }), null);
});

test('één weggevallen verbinding is geen oordeel', async () => {
  const reeks = (...uit) => { let n = 0; const probe = async () => uit[n++]; return { probe, wacht: 0, n: () => n }; };
  const weg = { ok: false, error: 'ECONNRESET' }, stil = { ok: false, error: 'timeout' }, goed = { ok: true };
  assert.equal((await tlsZeker('a.nl', [], reeks(weg, goed))).ok, true);
  const vast = reeks(weg, weg, weg, goed);
  assert.equal((await tlsZeker('a.nl', [], vast)).ok, false);
  assert.equal(vast.n(), 3);
  const traag = reeks(stil, stil, goed);
  assert.equal((await tlsZeker('a.nl', [], traag)).ok, false);
  assert.equal(traag.n(), 2);
});

test('verloopt bijna: houdt rekening met kort geldige certificaten', () => {
  const d = (n) => new Date(Date.now() + n * 86400e3);
  assert.equal(verlooptBijna({ van: d(-75), tot: d(15) }), true);
  assert.equal(verlooptBijna({ van: d(-60), tot: d(30) }), false);
  assert.equal(verlooptBijna({ van: d(-1), tot: d(6) }), false);
  assert.equal(verlooptBijna({ van: d(-6), tot: d(1) }), true);
});
