import { createHash } from 'node:crypto';

/** Gezouten hash van het IP-adres, voor misbruikgrenzen zonder het IP zelf op te slaan. */
export function ipHash(req: Request) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'onbekend';
  return createHash('sha256').update((process.env.IP_HASH_SALT || 'hackwijzer') + ip).digest('hex').slice(0, 32);
}
