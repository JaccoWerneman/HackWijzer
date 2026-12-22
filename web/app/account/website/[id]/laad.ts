import 'server-only';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { eisKlant } from '@/lib/klant/sessie';
import { UUID } from '@/lib/klant/winkel';
import type { VolledigRapport } from '@/lib/stappenplan';

/** Website van de ingelogde klant, met het gevraagde (of anders laatste) rapport. Andermans website geeft een 404. */
export async function laadWebsite(id: string, checkId?: string) {
  const k = await eisKlant();
  if (!UUID.test(id)) notFound();
  const sql = db();
  const [w] = await sql`select id, hostnaam, bewijs_code, bewijs_status, bewijs_methode, bewijs_melding from hackwijzer.websites where id = ${id} and klant_id = ${k.id}`;
  if (!w) notFound();
  const kies = checkId && UUID.test(checkId) ? checkId : null;
  const [s] = await sql`select id, resultaat, klaar_op from hackwijzer.scans where website_id = ${id} and status = 'klaar' and (${kies}::uuid is null or id = ${kies}::uuid) order by klaar_op desc limit 1`;
  return { klant: k, website: w, rapport: (s?.resultaat ?? null) as VolledigRapport | null, checkId: (s?.id ?? null) as string | null };
}
