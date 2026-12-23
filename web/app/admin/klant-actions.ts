'use server';
import { revalidatePath } from 'next/cache';
import { betaalTerug, werkIncassosBijStil } from '@/lib/betaling';
import { audit, requireAdmin } from '@/lib/beheer/session';
import { db } from '@/lib/db';
import { bewakingAan } from '@/lib/klant/bewaking';
import { maakInloglink } from '@/lib/klant/sessie';
import { storingAan } from '@/lib/storing';
import { activeerBestelling, trekBestellingIn, UUID } from '@/lib/klant/winkel';

export async function betaaldAction(fd: FormData) {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  if (UUID.test(id) && (await activeerBestelling(id, null))) await audit(s.beheerder.email, 'beheer.bestelling_betaald', String(fd.get('nummer')).slice(0, 20));
  revalidatePath('/admin');
}

export async function terugbetaaldAction(fd: FormData) {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  const b = UUID.test(id) ? await trekBestellingIn(id) : null;
  if (b) { await audit(s.beheerder.email, 'beheer.bestelling_terugbetaald', String(b.nummer)); await werkIncassosBijStil(); }
  revalidatePath('/admin');
}

/** Stuurt het geld echt terug via Mollie. */
export async function mollieTerugAction(_: { fout?: string } | null, fd: FormData): Promise<{ fout?: string } | null> {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  if (!UUID.test(id)) return null;
  const r = await betaalTerug(id);
  if ('fout' in r) return r;
  await audit(s.beheerder.email, 'beheer.bestelling_mollie_terug', String(r.nummer));
  revalidatePath('/admin');
  return null;
}

/** Testbestellingen tellen niet mee als omzet. */
export async function testAction(fd: FormData) {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  if (!UUID.test(id) || !(await storingAan())) return;
  const test = fd.get('test') === '1';
  const [b] = await db()`update hackwijzer.bestellingen set test = ${test} where id = ${id} and test <> ${test} returning nummer`;
  if (b) await audit(s.beheerder.email, test ? 'beheer.bestelling_test' : 'beheer.bestelling_echt', String(b.nummer));
  revalidatePath('/admin');
}

/** Rapport met eigen logo aan- of uitzetten voor een webbouwer. */
export async function bureauAction(fd: FormData) {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  if (!UUID.test(id) || !(await bewakingAan())) return;
  const aan = fd.get('aan') === '1';
  const [r] = await db()`insert into hackwijzer.klant_instellingen (klant_id, bureau) select id, ${aan} from hackwijzer.klanten where id = ${id}
    on conflict (klant_id) do update set bureau = excluded.bureau, bijgewerkt_op = now() returning klant_id`;
  if (r) await audit(s.beheerder.email, aan ? 'beheer.eigen_logo_aan' : 'beheer.eigen_logo_uit', id);
  revalidatePath('/admin');
}

/** Voor testen, of als een klant de mail niet krijgt. Komt altijd in het logboek. */
export async function inloglinkAction(_: { link?: string } | null, fd: FormData): Promise<{ link?: string } | null> {
  const s = await requireAdmin();
  const id = String(fd.get('id'));
  if (!UUID.test(id)) return null;
  const [k] = await db()`select id, email from hackwijzer.klanten where id = ${id}`;
  if (!k) return null;
  await audit(s.beheerder.email, 'beheer.inloglink_gemaakt', k.email);
  return { link: await maakInloglink(k.id) };
}
