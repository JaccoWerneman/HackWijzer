import type { Sql } from 'postgres';
import { metAdvies } from '@/lib/advies';
import { db } from '@/lib/db';

// Zelfde volgorde als hackwijzer.claim_scan() in db/014_wachtlijst_en_volgorde.sql.
const VOORRANG = (sql: Sql, t: 'w' | 's') => sql`case when ${sql(t)}.type = 'diep' and (not ${sql(t)}.automatisch or ${sql(t)}.aangemaakt_op < now() - interval '15 minutes') then 0
  when ${sql(t)}.type = 'gratis' then 1 when ${sql(t)}.type = 'diep' then 2 else 3 end`;

/** Haalt één gratis scan op, of null als het id ongeldig is of niet (meer) bestaat. Volledige checks staan alleen in het account. */
export async function getScan(id: string) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const sql = db();
  const [s] = await sql`select id, type, hostnaam, status, huidige_stap, cijfer, punten, resultaat, fout, aangemaakt_op, klaar_op,
      (select count(*)::int from hackwijzer.scans w where w.status = 'wacht'
        and (${VOORRANG(sql, 'w')}, w.aangemaakt_op) < (${VOORRANG(sql, 's')}, s.aangemaakt_op)) as voor_jou
    from hackwijzer.scans s where id = ${id} and type <> 'diep'`;
  if (!s) return null;
  const scan = JSON.parse(JSON.stringify(s));
  scan.vorige = null;
  // Ook een mislukte scan kan bevindingen hebben: het beperkte rapport van een site die onze scanner weigert.
  if (scan.resultaat) scan.resultaat.findings = metAdvies(scan.resultaat.findings, scan.resultaat.meta);
  if (scan.status === 'klaar' && scan.resultaat) {
    // Vorige afgeronde scan van hetzelfde domein, voor een voor-en-na. Alleen cijfer en aantallen, geen link.
    // Bij een maandelijkse herscan slaan we de scan van een dag eerder over: dat was dezelfde ronde (worker/src/herscan.js).
    const [v] = await sql`select cijfer, punten, resultaat, klaar_op from hackwijzer.scans
      where hostnaam = ${scan.hostnaam} and type <> 'diep' and status = 'klaar' and aangemaakt_op < ${s.aangemaakt_op}::timestamptz - ${s.type === 'herscan' ? '3 days' : '0 days'}::interval
      order by aangemaakt_op desc limit 1`;
    if (v?.resultaat) {
      type F = { sleutel: string; ok: boolean; ernst: string };
      type R = { findings: F[]; meta?: { niet_gemeten?: string[] } };
      // Wat we een van beide keren niet konden meten, is niet opgelost en ook niet nieuw.
      const gemist = (r: R, k: string) => r.meta?.niet_gemeten?.includes(k);
      const problemen = (r: R) => new Set(r.findings.filter((f) => !f.ok && f.ernst !== 'info').map((f) => f.sleutel));
      const oud = problemen(v.resultaat), nieuw = problemen(scan.resultaat);
      scan.vorige = {
        cijfer: v.cijfer, punten: v.punten, klaar_op: JSON.parse(JSON.stringify(v.klaar_op)),
        opgelost: [...oud].filter((k) => !nieuw.has(k) && !gemist(scan.resultaat, k)).length,
        nieuw: [...nieuw].filter((k) => !oud.has(k) && !gemist(v.resultaat as R, k)).length,
      };
    }
  }
  return scan;
}
