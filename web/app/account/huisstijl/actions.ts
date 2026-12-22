'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { instellingenVan, LOGO_MAX, logoSoort } from '@/lib/klant/bewaking';
import { eisKlant } from '@/lib/klant/sessie';

export type HuisstijlState = { fout?: string; ok?: boolean } | null;
const tekst = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? '').trim().slice(0, max) || null;

export async function huisstijlAction(_: HuisstijlState, fd: FormData): Promise<HuisstijlState> {
  const k = await eisKlant();
  if (!(await instellingenVan(k.id)).bureau) return { fout: 'Je account heeft nog geen rapport met eigen logo.' };
  const naam = tekst(fd, 'naam', 80), contact = tekst(fd, 'contact', 200);
  if (!naam) return { fout: 'Vul de naam van je bedrijf in.' };
  const sql = db();
  const bestand = fd.get('logo');
  if (bestand instanceof File && bestand.size > 0) {
    if (bestand.size > LOGO_MAX) return { fout: 'Je logo is te groot. Kies een bestand van hooguit 400 kB.' };
    const inhoud = Buffer.from(await bestand.arrayBuffer());
    const soort = logoSoort(inhoud);
    if (!soort) return { fout: 'Dit bestand kunnen we niet gebruiken. Kies een png, jpg of webp.' };
    await sql`update hackwijzer.klant_instellingen set logo = ${inhoud}, logo_type = ${soort} where klant_id = ${k.id}`;
  } else if (fd.get('weg') === 'ja') {
    await sql`update hackwijzer.klant_instellingen set logo = null, logo_type = null where klant_id = ${k.id}`;
  }
  await sql`update hackwijzer.klant_instellingen set bureau_naam = ${naam}, bureau_contact = ${contact}, bijgewerkt_op = now() where klant_id = ${k.id}`;
  revalidatePath('/account', 'layout');
  return { ok: true };
}
