import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { newToken, sha256 } from '@/lib/beheer/crypto';
import { clientInfo } from '@/lib/beheer/session';
import { HINT_COOKIE } from './hint';
import { MAIL_INLOG, stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { SITE } from '@/lib/site';

const COOKIE = process.env.NODE_ENV === 'production' ? '__Host-hw_klant' : 'hw_klant';
export const SESSIE_DAGEN = 30;
export const LINK_MINUTEN = 30;

export type Klant = { id: string; email: string; meldingen: boolean };

/** Maakt een eenmalige inloglink. Alleen de hash komt in de database. */
export async function maakInloglink(klantId: string, minuten = LINK_MINUTEN) {
  const token = newToken();
  await db()`insert into hackwijzer.klant_inloglinks (token_hash, klant_id, verloopt_op)
    values (${sha256(token)}, ${klantId}, now() + make_interval(mins => ${minuten}))`;
  return `${SITE.url}/inloggen/${token}`;
}

export async function mailInloglink(k: { id: string; email: string }) {
  const link = await maakInloglink(k.id);
  return stuurMail({
    aan: k.email,
    grens: MAIL_INLOG,
    ...maakMail({
      onderwerp: 'Je inloglink voor Hackwijzer', voorproef: `De link werkt één keer en is ${LINK_MINUTEN} minuten geldig.`, kop: 'Inloggen bij Hackwijzer',
      blokken: ['Klik op de knop om in te loggen.'], knop: { tekst: 'Log in', url: link }, kaleLink: true,
      na: [`De link werkt één keer en is ${LINK_MINUTEN} minuten geldig.`],
      voet: ['Heb je hier niet om gevraagd? Dan hoef je niets te doen. Zonder deze link komt niemand in je account.'],
    }),
  });
}

/** Wisselt een inloglink in voor een sessie. Geeft false als de link op of verlopen is. */
export async function gebruikInloglink(token: string) {
  const sql = db();
  const [l] = await sql`delete from hackwijzer.klant_inloglinks where token_hash = ${sha256(token)} and verloopt_op > now() returning klant_id`;
  if (!l) return false;
  const nieuw = newToken();
  const { apparaat } = await clientInfo();
  await sql`insert into hackwijzer.klant_sessies (token_hash, klant_id, apparaat, verloopt_op)
    values (${sha256(nieuw)}, ${l.klant_id}, ${apparaat}, now() + make_interval(days => ${SESSIE_DAGEN}))`;
  await sql`update hackwijzer.klanten set laatst_ingelogd_op = now() where id = ${l.klant_id}`;
  // Lax en niet strict: anders ben je na een klik vanuit je mail schijnbaar uitgelogd.
  (await cookies()).set(COOKIE, nieuw, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: SESSIE_DAGEN * 86400 });
  return true;
}

export async function huidigeKlant(): Promise<Klant | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [k] = await db()`select k.id, k.email, k.meldingen from hackwijzer.klant_sessies s join hackwijzer.klanten k on k.id = s.klant_id
    where s.token_hash = ${sha256(token)} and s.verloopt_op > now()`;
  return k ? { id: k.id, email: k.email, meldingen: k.meldingen } : null;
}

export async function eisKlant(): Promise<Klant> {
  const k = await huidigeKlant();
  if (!k) redirect('/inloggen');
  return k;
}

export async function logUit(overal = false) {
  const c = await cookies();
  const token = c.get(COOKIE)?.value;
  if (token) {
    if (overal) await db()`delete from hackwijzer.klant_sessies where klant_id = (select klant_id from hackwijzer.klant_sessies where token_hash = ${sha256(token)})`;
    else await db()`delete from hackwijzer.klant_sessies where token_hash = ${sha256(token)}`;
  }
  // Met secure erbij, anders weigert de browser een __Host-cookie te wissen.
  c.set(COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  c.delete(HINT_COOKIE);
}
