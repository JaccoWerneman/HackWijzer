'use server';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { clientInfo, recordFailure, tooManyAttempts } from '@/lib/beheer/session';
import { sha256 } from '@/lib/beheer/crypto';
import { gebruikInloglink, mailInloglink } from '@/lib/klant/sessie';
import { mailAan } from '@/lib/mail';

export type InlogState = { fout?: string; klaar?: boolean; email?: string } | null;

export async function vraagLinkAction(_: InlogState, fd: FormData): Promise<InlogState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) return { fout: 'Vul een geldig e-mailadres in.', email };
  if (!mailAan()) return { fout: 'Inloggen kan nog even niet: we kunnen nog geen mail versturen.', email };
  const { ipHash } = await clientInfo();
  const sleutels = [`klant-ip:${ipHash}`, `klant-mail:${sha256(email)}`];
  if ((await tooManyAttempts(sleutels[0], 10)) || (await tooManyAttempts(sleutels[1], 4))) return { fout: 'Je hebt al een paar links aangevraagd. Kijk in je mail, of probeer het over een kwartier opnieuw.', email };
  await recordFailure(sleutels);
  // Na het antwoord versturen, zodat niemand aan de snelheid kan zien of een adres een account heeft.
  after(async () => {
    const [k] = await db()`select id, email from hackwijzer.klanten where lower(email) = ${email}`;
    if (k) await mailInloglink({ id: k.id, email: k.email }).catch((e) => console.error('inlogmail:', e.message));
  });
  return { klaar: true, email };
}

export async function gebruikLinkAction(fd: FormData) {
  const token = String(fd.get('token') ?? '');
  redirect((await gebruikInloglink(token)) ? '/account' : '/inloggen?verlopen=1');
}
