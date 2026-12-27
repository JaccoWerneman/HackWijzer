'use server';
import { audit, clientInfo } from '@/lib/beheer/session';
import { sha256 } from '@/lib/beheer/crypto';
import { isOnderwerp, MAX, ONDERWERPEN } from '@/lib/contact';
import { db } from '@/lib/db';
import { MAIL_LAAG, mailAan, mailRuimte, stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { SITE } from '@/lib/site';

export type ContactVelden = { naam: string; email: string; onderwerp: string; website: string; bericht: string };
export type ContactState = { fout?: string; veld?: keyof ContactVelden; ok?: boolean; velden: ContactVelden } | null;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
const PER_UUR = 5; // per IP-adres
const PER_DAG_PER_IP = 8; // zodat een paar mensen de dag niet voor iedereen opmaken
const PER_DAG = 40; // van iedereen samen, zodat spam nooit de gratis mails (100 per dag) voor klanten opmaakt

export async function contactAction(_: ContactState, fd: FormData): Promise<ContactState> {
  const lees = (naam: string) => String(fd.get(naam) ?? '').trim();
  const regel = (naam: string) => lees(naam).replace(/\s+/g, ' ');
  const velden: ContactVelden = {
    naam: regel('naam').slice(0, MAX.naam), email: lees('email'), onderwerp: lees('onderwerp'),
    website: regel('website').slice(0, MAX.website), bericht: lees('bericht').replace(/\r\n?/g, '\n'),
  };
  const { naam, email, onderwerp, website, bericht } = velden;

  // Onzichtbaar veld: alleen robots vullen dit in. Die krijgen gewoon "gelukt" te zien.
  if (lees('hw_extra')) return { ok: true, velden };
  if (!EMAIL.test(email) || email.length > MAX.email) return { fout: 'Vul een geldig e-mailadres in, dan kunnen we je antwoorden.', veld: 'email', velden };
  if (!isOnderwerp(onderwerp)) return { fout: 'Kies waar je bericht over gaat.', veld: 'onderwerp', velden };
  if (onderwerp === 'bezwaar' && !website) return { fout: 'Vul in om welke website het gaat.', veld: 'website', velden };
  if (!bericht) return { fout: 'Schrijf nog even je bericht.', veld: 'bericht', velden };
  if (bericht.length > MAX.bericht) return { fout: `Je bericht is te lang. Er passen ${MAX.bericht.toLocaleString('nl-NL')} tekens in.`, veld: 'bericht', velden };

  const nietGelukt = { fout: `Versturen lukt nu niet. Je bericht staat hier nog. Probeer het straks opnieuw, of mail ons op ${SITE.email}.`, velden };
  if (!mailAan()) return nietGelukt;
  try {
    const { ipHash } = await clientInfo();
    const [{ uur, zelf, dag }] = await db()`select
        count(*) filter (where ip_hash = ${ipHash} and tijdstip > now() - interval '1 hour')::int as uur,
        count(*) filter (where ip_hash = ${ipHash})::int as zelf, count(*)::int as dag
      from hackwijzer.audit_log where actie = 'contact' and tijdstip > now() - interval '1 day'`;
    if (uur >= PER_UUR || zelf >= PER_DAG_PER_IP || dag >= PER_DAG || !(await mailRuimte(MAIL_LAAG))) return { fout: `Er zijn net te veel berichten verstuurd. Probeer het later opnieuw, of mail ons op ${SITE.email}.`, velden };
    // In het logboek komt alleen het onderwerp, nooit de naam, het adres of het bericht.
    await audit('bezoeker', 'contact', onderwerp);

    await stuurMail({
      aan: SITE.email,
      antwoordAan: email,
      eenmalig: `contact-${sha256(JSON.stringify(velden))}`,
      ...maakMail({
        onderwerp: `Contact: ${ONDERWERPEN[onderwerp]}${naam ? ` (${naam})` : ''}`,
        voorproef: bericht.replace(/\s+/g, ' ').slice(0, 120),
        kop: ONDERWERPEN[onderwerp],
        blokken: [
          { lijst: [...(naam ? [{ kop: 'Naam', tekst: naam }] : []), { kop: 'E-mail', tekst: email }, ...(website ? [{ kop: 'Website', tekst: website }] : [])] },
          ...bericht.split(/\n+/).filter((r) => r.trim()),
        ],
        voet: [
          'Verstuurd via het contactformulier. Beantwoord deze mail, dan gaat je antwoord naar de afzender.',
          ...(onderwerp === 'bezwaar' ? ['Let op: iedereen kan elk e-mailadres invullen. Wacht op antwoord vanaf een adres op dat domein voordat je de website blokkeert.'] : []),
        ],
      }),
    });
  } catch (e) {
    console.error('contact:', (e as Error).message);
    return nietGelukt;
  }
  return { ok: true, velden };
}
