import 'server-only';
import type { ISql } from 'postgres';
import { db } from '@/lib/db';

// De rem op misbruik door robots. Kijken en tellen gebeurt in één beurt. Doe je dat los van elkaar, dan komen honderd
// verzoeken die tegelijk aankomen er allemaal door, omdat ze alle honderd nog "nul keer geprobeerd" zien.

/** Hooguit max keer in zoveel minuten. Pogingen bewaren we één dag, dus minuten is hooguit 1440. */
export type Grens = { sleutel: string; max: number; minuten: number };
export const DAG = 24 * 60;

/** Zolang deze transactie loopt, wacht iedereen met dezelfde naam op zijn beurt. */
export const opSlot = (sql: ISql<{}>, naam: string) => sql`select pg_advisory_xact_lock(hashtextextended(${'hackwijzer:' + naam}, 0))`;

async function vol(sql: ISql<{}>, grenzen: Grens[]) {
  for (const g of grenzen) {
    const [r] = await sql`select count(*)::int as n from hackwijzer.beheer_pogingen
      where sleutel = ${g.sleutel} and tijdstip > now() - make_interval(mins => ${g.minuten})`;
    if (r.n >= g.max) return g.sleutel;
  }
  return null;
}

/** Telt deze poging mee, of zegt welke grens is bereikt (dan telt hij niet mee). */
export async function neemPoging(grenzen: Grens[]): Promise<{ vol: string } | { vol: null; ids: string[] }> {
  const nu = await vol(db(), grenzen); // eerst zonder slot, zodat een stortvloed geen verbindingen bezet houdt
  if (nu) return { vol: nu };
  return db().begin(async (sql) => {
    const sleutels = [...new Set(grenzen.map((g) => g.sleutel))].sort(); // vaste volgorde, anders wachten er twee op elkaar
    for (const s of sleutels) await opSlot(sql, s);
    const dicht = await vol(sql, grenzen);
    if (dicht) return { vol: dicht };
    const rijen = await sql`insert into hackwijzer.beheer_pogingen (sleutel) select unnest(${sleutels}::text[]) returning id`;
    await sql`delete from hackwijzer.beheer_pogingen where tijdstip < now() - interval '1 day'`;
    return { vol: null, ids: rijen.map((r) => String(r.id)) };
  });
}

/** De poging was goed, dus hij telt niet mee als vergissing. */
export async function geefPogingTerug(ids: string[]) {
  await db()`delete from hackwijzer.beheer_pogingen where id = any(${ids}::bigint[])`;
}
