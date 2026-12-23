import 'server-only';
import type { Mail } from './mailopmaak';
import { db } from './db';
import { SITE } from './site';

export const mailAan = () => Boolean(process.env.RESEND_API_KEY);

/** Verstuurt via Resend. Geeft false als mail nog niet is ingesteld. */
export async function stuurMail(m: Mail & { aan: string }) {
  if (!mailAan()) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_VAN || `Hackwijzer <${SITE.email}>`, to: [m.aan], subject: m.onderwerp, text: m.tekst, html: m.html }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`mail niet verstuurd (${r.status})`);
  // Tellen voor het tabblad Verbruik. Mislukt dat, dan is de mail nog steeds verstuurd.
  await db()`insert into hackwijzer.verbruik as v (dienst, aantal) values ('mail', 1) on conflict (dag, dienst) do update set aantal = v.aantal + 1`
    .catch((e) => console.error('verbruik:', e.message));
  return true;
}
