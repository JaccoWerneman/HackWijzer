'use server';
import { clientInfo, recordFailure, tooManyAttempts } from '@/lib/beheer/session';
import { werkIncassosBijStil } from '@/lib/betaling';
import { herroep } from '@/lib/klant/winkel';

export type HerroepState = { fout?: string; ok?: string } | null;

export async function herroepAction(_: HerroepState, fd: FormData): Promise<HerroepState> {
  const nummer = Number(String(fd.get('nummer') ?? '').replace(/\D/g, ''));
  const email = String(fd.get('email') ?? '').trim();
  const { ipHash } = await clientInfo();
  const sleutel = `herroep:${ipHash}`;
  if (await tooManyAttempts(sleutel, 8)) return { fout: 'Te veel pogingen. Wacht een kwartier, of mail ons.' };
  if (!Number.isSafeInteger(nummer) || nummer < 1 || !email || !(await herroep({ nummer, email }))) {
    await recordFailure([sleutel]);
    return { fout: 'We vonden geen bestelling met dit nummer en e-mailadres die nog binnen de 14 dagen valt. Klopt dit niet, mail ons dan.' };
  }
  await werkIncassosBijStil();
  return { ok: `Bestelling ${nummer} is ongedaan gemaakt op ${new Date().toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' })}. Je krijgt je geld binnen 14 dagen terug.` };
}
