'use server';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { clientInfo } from '@/lib/beheer/session';
import { sha256 } from '@/lib/beheer/crypto';
import { gebruikInloglink, mailInloglink } from '@/lib/klant/sessie';
import { MAIL_INLOG, mailAan, mailRuimte } from '@/lib/mail';
import { DAG, neemPoging } from '@/lib/rem';
import { SITE } from '@/lib/site';

export type InlogState = { fout?: string; klaar?: boolean; email?: string } | null;

export async function vraagLinkAction(_: InlogState, fd: FormData): Promise<InlogState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) return { fout: 'Vul een geldig e-mailadres in.', email };
  if (!mailAan()) return { fout: 'Inloggen kan nog even niet: we kunnen nog geen mail versturen.', email };
  const { ipHash } = await clientInfo();
  // Per adres én aansluiting, anders kan een ander jou buitensluiten door jouw adres steeds in te vullen.
  // Per adres geldt daarnaast een ruime grens, zodat niemand een mailbox kan volgooien.
  const adres = sha256(email);
  if (!(await mailRuimte(MAIL_INLOG))) return { fout: `We kunnen vandaag even geen inloglinks meer sturen. Probeer het morgen opnieuw, of mail ons op ${SITE.email}.`, email };
  const { vol } = await neemPoging([
    { sleutel: `klant-ip:${ipHash}`, max: 10, minuten: 15 }, { sleutel: `klant-mail:${adres}:${ipHash}`, max: 4, minuten: 15 },
    { sleutel: `klant-mail:${adres}`, max: 12, minuten: 60 }, { sleutel: `klant-mail:${adres}`, max: 20, minuten: DAG },
  ]);
  if (vol) return { fout: 'Je hebt al een paar links aangevraagd. Kijk in je mail, of probeer het later opnieuw.', email };
  // Na het antwoord versturen, zodat niemand aan de snelheid kan zien of een adres een account heeft.
  after(async () => {
    // Een account telt pas na een betaling of een eerste keer inloggen. Anders kan iemand met een onbetaalde bestelling
    // op andermans adres onze inlogmails daarheen laten sturen.
    const [k] = await db()`select id, email from hackwijzer.klanten k where lower(email) = ${email} and (laatst_ingelogd_op is not null
      or exists (select 1 from hackwijzer.bestellingen b where b.klant_id = k.id and b.status in ('betaald', 'terugbetaald')))`;
    if (k) await mailInloglink({ id: k.id, email: k.email }).catch((e) => console.error('inlogmail:', e.message));
  });
  return { klaar: true, email };
}

export async function gebruikLinkAction(fd: FormData) {
  const token = String(fd.get('token') ?? '');
  redirect((await gebruikInloglink(token)) ? '/account' : '/inloggen?verlopen=1');
}
