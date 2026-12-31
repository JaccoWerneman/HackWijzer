'use server';
import { sha256 } from '@/lib/beheer/crypto';
import { clientInfo } from '@/lib/beheer/session';
import { werkIncassosBijStil } from '@/lib/betaling';
import { herroep } from '@/lib/klant/winkel';
import { DAG, geefPogingTerug, neemPoging } from '@/lib/rem';
import { SITE } from '@/lib/site';

export type HerroepState = { fout?: string; ok?: string } | null;

export async function herroepAction(_: HerroepState, fd: FormData): Promise<HerroepState> {
  const nummer = Number(String(fd.get('nummer') ?? '').replace(/\D/g, ''));
  const email = String(fd.get('email') ?? '').trim();
  const { ipHash } = await clientInfo();
  const nietGevonden = { fout: 'We vonden geen bestelling met dit nummer en e-mailadres die nog binnen de 14 dagen valt. Klopt dit niet, mail ons dan.' };
  if (!Number.isSafeInteger(nummer) || nummer < 1 || !email) return nietGevonden;
  // Ook per e-mailadres, over alle aansluitingen heen: bestelnummers lopen op, dus wie iemands adres kent, kan gaan raden.
  const p = await neemPoging([{ sleutel: `herroep:${ipHash}`, max: 8, minuten: 15 }, { sleutel: `herroep-mail:${sha256(email.toLowerCase())}`, max: 5, minuten: DAG }]);
  if (p.vol !== null) return { fout: `Te veel pogingen. Mail ons op ${SITE.email}, dan maken wij je aankoop ongedaan.` };
  if (!(await herroep({ nummer, email }))) return nietGevonden;
  await geefPogingTerug(p.ids);
  await werkIncassosBijStil();
  return { ok: `Bestelling ${nummer} is ongedaan gemaakt op ${new Date().toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' })}. Je krijgt je geld binnen 14 dagen terug.` };
}
