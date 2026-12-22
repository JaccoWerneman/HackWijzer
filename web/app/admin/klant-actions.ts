'use server';
import { revalidatePath } from 'next/cache';
import { audit, requireAdmin } from '@/lib/beheer/session';
import { db } from '@/lib/db';
import { maakInloglink } from '@/lib/klant/sessie';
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
  if (b) await audit(s.beheerder.email, 'beheer.bestelling_terugbetaald', String(b.nummer));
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
