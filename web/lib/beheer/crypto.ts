import 'server-only';
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// Alle cryptografie voor de beheerpagina, alleen met de ingebouwde crypto van Node.

export function adminSecret(): string | null {
  const s = process.env.ADMIN_SECRET || '';
  return s.length >= 24 ? s : null;
}

export function sha256(s: string) {
  return createHash('sha256').update(s).digest('hex');
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(sha256(a));
  const bb = Buffer.from(sha256(b));
  return timingSafeEqual(ab, bb);
}

/* ---------- Wachtwoorden (scrypt) ---------- */

function scryptAsync(pw: string, salt: Buffer, len: number): Promise<Buffer> {
  return new Promise((res, rej) => scrypt(pw.normalize('NFKC'), salt, len, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (e, k) => (e ? rej(e) : res(k))));
}

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scryptAsync(pw, salt, 64);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [alg, saltB64, keyB64] = stored.split('$');
  if (alg !== 'scrypt' || !saltB64 || !keyB64) return false;
  const want = Buffer.from(keyB64, 'base64');
  const got = await scryptAsync(pw, Buffer.from(saltB64, 'base64'), want.length);
  return timingSafeEqual(want, got);
}

// Een vaste nep-hash, zodat een onbekend e-mailadres even lang duurt als een fout wachtwoord.
export const DUMMY_HASH = 'scrypt$AAAAAAAAAAAAAAAAAAAAAA==$' + Buffer.alloc(64).toString('base64');

/* ---------- Versleuteling van het TOTP-geheim ---------- */

function encKey() {
  const s = adminSecret();
  if (!s) throw new Error('ADMIN_SECRET ontbreekt');
  return createHash('sha256').update('hackwijzer-beheer-totp:' + s).digest();
}

export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', encKey(), iv);
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), ct.toString('base64')].join('.');
}

export function decrypt(box: string) {
  const [v, iv, tag, ct] = box.split('.');
  if (v !== 'v1') throw new Error('Onbekend formaat');
  const d = createDecipheriv('aes-256-gcm', encKey(), Buffer.from(iv, 'base64'));
  d.setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([d.update(Buffer.from(ct, 'base64')), d.final()]).toString('utf8');
}

/* ---------- TOTP (RFC 6238, 30 seconden, 6 cijfers, SHA-1) ---------- */

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buf: Buffer) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string) {
  const clean = s.replace(/[\s=]/g, '').toUpperCase();
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of clean) {
    const i = B32.indexOf(ch);
    if (i < 0) throw new Error('Ongeldige base32');
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

export function newTotpSecret() {
  return base32Encode(randomBytes(20));
}

export function totpAt(secretB32: string, step: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac('sha1', base32Decode(secretB32)).update(msg).digest();
  const off = h[h.length - 1] & 15;
  const n = ((h[off] & 0x7f) << 24) | (h[off + 1] << 16) | (h[off + 2] << 8) | h[off + 3];
  return String(n % 1_000_000).padStart(6, '0');
}

/** Geeft de tijdstap terug als de code klopt (1 stap speling), anders null. */
export function verifyTotp(secretB32: string, code: string, afterStep = 0, now = Date.now()): number | null {
  const c = code.replace(/\s/g, '');
  if (!/^\d{6}$/.test(c)) return null;
  const cur = Math.floor(now / 1000 / 30);
  for (const step of [cur - 1, cur, cur + 1]) {
    if (step <= afterStep) continue;
    if (safeEqual(totpAt(secretB32, step), c)) return step;
  }
  return null;
}

export function otpauthUrl(secretB32: string, account: string) {
  const label = encodeURIComponent(`Hackwijzer Beheer:${account}`);
  return `otpauth://totp/${label}?secret=${secretB32}&issuer=${encodeURIComponent('Hackwijzer Beheer')}&algorithm=SHA1&digits=6&period=30`;
}

/* ---------- Reservecodes en sessietokens ---------- */

const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export function newBackupCodes(n = 10) {
  return Array.from({ length: n }, () => {
    const b = randomBytes(10);
    const s = Array.from(b, (x) => CODE_ALPHABET[x % CODE_ALPHABET.length]).join('');
    return `${s.slice(0, 5)}-${s.slice(5)}`;
  });
}

export function normalizeBackupCode(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function newToken() {
  return randomBytes(32).toString('base64url');
}
