import 'server-only';
import { db } from './db';
import type { Mail } from './mailopmaak';
import { SITE } from './site';

export const mailAan = () => Boolean(process.env.RESEND_API_KEY);

/** Voor de storingscontrole (lib/storing.ts). Mag nooit zelf iets laten mislukken. Dezelfde fout telt eens per 10 minuten. */
export async function noteerMailfout(soort: 'versturen' | 'bezorging', aan: string, reden: string, ref: string | null = null) {
  await db()`insert into hackwijzer.mail_fouten (soort, aan, reden, ref) select ${soort}, ${aan.toLowerCase()}, ${reden}, ${ref}
    where not exists (select 1 from hackwijzer.mail_fouten where soort = ${soort} and aan = ${aan.toLowerCase()} and tijdstip > now() - interval '10 minutes')
    on conflict (ref) do nothing`.catch((e) => console.error('mailfout:', e.message));
}

// Per dag (UTC) gaan er 100 gratis mails uit, van site en worker samen. Zo blijft er altijd ruimte voor wat het hardst nodig is.
export const MAIL_LAAG = 70; // contact en bevestigingen; de maandelijkse herscan stopt hier ook (worker/src/herscan.js)
export const MAIL_INLOG = 90; // inloglinks; de laatste tien zijn voor bestellingen, waarschuwingen en storingen

/** Mag er vandaag nog een mail van deze soort uit? Lukt tellen niet, dan wel. */
export async function mailRuimte(grens: number) {
  try {
    const [r] = await db()`select coalesce(sum(aantal), 0)::int as n from hackwijzer.verbruik where dienst = 'mail' and dag = (now() at time zone 'UTC')::date`;
    return r.n < grens;
  } catch { return true; }
}

/**
 * Reserveert een mail in de telling van vandaag, ook voor het tabblad Verbruik. Kijken en tellen in één opdracht, anders gaan
 * mails die tegelijk vertrekken samen over de grens. Geeft de dag, false als de grens bereikt is, of null als tellen niet lukt.
 */
async function reserveerMail(grens: number | null): Promise<string | false | null> {
  try {
    const [r] = await db()`insert into hackwijzer.verbruik as v (dienst, aantal) values ('mail', 1)
      on conflict (dag, dienst) do update set aantal = v.aantal + 1 where ${grens}::int is null or v.aantal < ${grens}::int returning dag::text as dag`;
    return r?.dag ?? false;
  } catch (e) {
    console.error('verbruik:', (e as Error).message);
    return null;
  }
}

/**
 * Verstuurt via Resend. Geeft false als mail nog niet is ingesteld. Met eenmalig gaat dezelfde mail hooguit één keer per dag weg.
 * Met grens (MAIL_LAAG of MAIL_INLOG) gaat hij alleen weg als er vandaag nog zoveel ruimte is, en anders volgt een fout.
 */
export async function stuurMail(m: Mail & { aan: string; antwoordAan?: string; eenmalig?: string; grens?: number }) {
  if (!mailAan()) return false;
  const dag = await reserveerMail(m.grens ?? null);
  if (dag === false) throw new Error('geen ruimte meer voor deze mail vandaag');
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json', ...(m.eenmalig ? { 'idempotency-key': m.eenmalig } : {}) },
      body: JSON.stringify({ from: process.env.MAIL_VAN || `Hackwijzer <${SITE.email}>`, to: [m.aan], subject: m.onderwerp, text: m.tekst, html: m.html, ...(m.antwoordAan ? { reply_to: m.antwoordAan } : {}) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`mail niet verstuurd (${r.status})`);
  } catch (e) {
    if (dag) await db()`update hackwijzer.verbruik set aantal = greatest(aantal - 1, 0) where dienst = 'mail' and dag = ${dag}::date`.catch(() => {});
    await noteerMailfout('versturen', m.aan, (e as Error).message);
    throw e;
  }
  return true;
}
