import { createHash } from 'node:crypto';
import { isIPv6 } from 'node:net';

/** Bij IPv6 krijgt één aansluiting miljarden adressen. We nemen daarom het deel dat bij de aansluiting hoort (/64). */
export function ipDeel(ip: string) {
  if (!isIPv6(ip)) return ip;
  const v4 = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (v4) return v4[1];
  const [voor, na] = ip.toLowerCase().split('%')[0].split('::');
  const links = voor ? voor.split(':') : [];
  const rechts = na ? na.split(':') : [];
  const groepen = na === undefined ? links : [...links, ...Array(Math.max(0, 8 - links.length - rechts.length)).fill('0'), ...rechts];
  return `${groepen.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

// Zonder IP_HASH_SALT nemen we iets anders dat alleen de server kent. Een vaste tekst uit deze code zou te raden zijn.
const ZOUT = process.env.IP_HASH_SALT || process.env.DATABASE_URL || 'hackwijzer';

/** Gezouten hash van het IP-adres, voor misbruikgrenzen zonder het IP zelf op te slaan. */
export function hashVanHeaders(h: { get(naam: string): string | null }) {
  const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'onbekend';
  return createHash('sha256').update(ZOUT + ipDeel(ip)).digest('hex').slice(0, 32);
}

export const ipHash = (req: Request) => hashVanHeaders(req.headers);
