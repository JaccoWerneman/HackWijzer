import { db } from '@/lib/db';

/** Haalt één scan op, of null als het id ongeldig is of niet (meer) bestaat. */
export async function getScan(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = db();
  const [s] = await sql`select id, hostnaam, status, huidige_stap, cijfer, punten, resultaat, fout, aangemaakt_op, klaar_op,
      (select count(*)::int from hackwijzer.scans w where w.status = 'wacht' and w.aangemaakt_op < s.aangemaakt_op) as voor_jou
    from hackwijzer.scans s where id = ${id}`;
  return s ? JSON.parse(JSON.stringify(s)) : null;
}
