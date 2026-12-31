import 'server-only';
import { cookies, headers } from 'next/headers';
import { EIGEN_COOKIE } from '@/lib/bezoek';
import { db } from '@/lib/db';
import { hashVanHeaders } from '@/lib/iphash';
import { newToken, sha256 } from './crypto';

export const COOKIE = process.env.NODE_ENV === 'production' ? '__Host-hw_beheer' : 'hw_beheer';
export const HALF_MIN = 10; // minuten om de code in te vullen na het wachtwoord
export const FULL_HOURS = 12; // daarna opnieuw inloggen
export const IDLE_HOURS = 2; // zo lang niets gedaan: uitgelogd

export type Beheerder = { id: string; email: string; totp_aan: boolean };
export type Sessie = { id: string; stap: 'wachtwoord' | 'klaar'; foute_codes: number; beheerder: Beheerder };

export async function clientInfo() {
  const h = await headers();
  return { ipHash: hashVanHeaders(h), apparaat: describeUA(h.get('user-agent') || '') };
}

function describeUA(ua: string) {
  const os = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Onbekend';
  const br = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  return `${br} op ${os}`;
}

export async function anyAdmin() {
  const [r] = await db()`select exists(select 1 from hackwijzer.beheerders) as er`;
  return Boolean(r.er);
}

export async function startSession(beheerderId: string) {
  const sql = db();
  const token = newToken();
  const { ipHash, apparaat } = await clientInfo();
  await sql`insert into hackwijzer.beheer_sessies (token_hash, beheerder_id, stap, ip_hash, apparaat, verloopt_op)
    values (${sha256(token)}, ${beheerderId}, 'wachtwoord', ${ipHash}, ${apparaat}, now() + make_interval(mins => ${HALF_MIN}))`;
  await setCookie(token);
}

async function setCookie(token: string) {
  const c = await cookies();
  c.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: FULL_HOURS * 3600 });
}

export async function currentSession(): Promise<Sessie | null> {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (!token) return null;
  const sql = db();
  const [r] = await sql`select s.id, s.stap, s.foute_codes, b.id as bid, b.email, b.totp_aan
      from hackwijzer.beheer_sessies s join hackwijzer.beheerders b on b.id = s.beheerder_id
     where s.token_hash = ${sha256(token)} and s.verloopt_op > now()
       and (s.stap = 'wachtwoord' or s.laatst_gezien_op > now() - make_interval(hours => ${IDLE_HOURS}))`;
  if (!r) return null;
  if (r.stap === 'klaar') {
    await sql`update hackwijzer.beheer_sessies set laatst_gezien_op = now()
               where id = ${r.id} and laatst_gezien_op < now() - interval '1 minute'`;
  }
  return { id: r.id, stap: r.stap, foute_codes: r.foute_codes, beheerder: { id: r.bid, email: r.email, totp_aan: r.totp_aan } };
}

/** Na een goede code: sessie volledig maken en een nieuw token uitgeven. */
export async function completeSession(sessieId: string) {
  const token = newToken();
  await db()`update hackwijzer.beheer_sessies
      set stap = 'klaar', token_hash = ${sha256(token)}, laatst_gezien_op = now(),
          verloopt_op = now() + make_interval(hours => ${FULL_HOURS})
    where id = ${sessieId}`;
  await setCookie(token);
  // Eigen bezoek van de beheerder telt niet mee in de statistieken, ook niet na uitloggen.
  (await cookies()).set(EIGEN_COOKIE, '1', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 365 * 86400 });
}

export async function endSession() {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (token) await db()`delete from hackwijzer.beheer_sessies where token_hash = ${sha256(token)}`;
  c.delete(COOKIE);
}

/** Voor elke beheeractie: alleen een volledig ingelogde sessie mag verder. */
export async function requireAdmin(): Promise<Sessie> {
  const s = await currentSession();
  if (!s || s.stap !== 'klaar') throw new Error('Niet ingelogd');
  return s;
}

export async function audit(actor: string, actie: string, doel: string | null = null) {
  const { ipHash } = await clientInfo();
  await db()`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values (${actor}, ${actie}, ${doel}, ${ipHash})`;
}

/* ---------- Afremmen van raden (de rest staat in lib/rem.ts) ---------- */

async function tooManyAttempts(key: string, max: number, minutes = 15) {
  const [r] = await db()`select count(*)::int as n from hackwijzer.beheer_pogingen
    where sleutel = ${key} and tijdstip > now() - make_interval(mins => ${minutes})`;
  return r.n >= max;
}

async function recordFailure(keys: string[]) {
  const sql = db();
  for (const k of keys) await sql`insert into hackwijzer.beheer_pogingen (sleutel) values (${k})`;
  await sql`delete from hackwijzer.beheer_pogingen where tijdstip < now() - interval '1 day'`;
}

/**
 * Mag deze beheerder nog een code uit de app proberen? Telt over alle sessies heen, want wie het wachtwoord heeft,
 * kan steeds een nieuwe sessie beginnen. We tellen vóór het nakijken, zodat veel pogingen tegelijk ook meetellen.
 * Een reservecode blijft altijd werken, zodat de echte beheerder er nog in kan.
 */
export async function magCodeProberen(beheerderId: string) {
  const key = `code:${beheerderId}`;
  await recordFailure([key]);
  return !(await tooManyAttempts(key, 11)) && !(await tooManyAttempts(key, 31, 24 * 60));
}

/** Na een goede code tellen de eerdere vergissingen niet meer mee. */
export async function codeWasGoed(beheerderId: string) {
  await db()`delete from hackwijzer.beheer_pogingen where sleutel = ${`code:${beheerderId}`}`;
}
