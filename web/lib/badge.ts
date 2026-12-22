import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { BADGE_CIJFERS, BADGE_DAGEN, type BadgeStand } from '@/lib/badge-beeld';

export function badgeHost(ruw: string) {
  let s = ruw;
  try { s = decodeURIComponent(ruw); } catch { return null; }
  const { host } = normalizeHost(s);
  // Alleen een kale hostnaam, zodat elke site precies één badge-adres heeft.
  return host && host === s ? host : null;
}

/** Laatste afgeronde scan van dit adres, of null als er geen recente A of B is. */
export async function badgeStand(host: string): Promise<BadgeStand | null> {
  const sql = db();
  const [s] = await sql`select cijfer, klaar_op from hackwijzer.scans
    where hostnaam = ${host} and type <> 'diep' and status = 'klaar' and klaar_op is not null
      and aangemaakt_op > now() - ${BADGE_DAGEN} * interval '1 day'
      and not exists (select 1 from hackwijzer.blocklist where hostnaam in (${host}, ${host.replace(/^www\./, '')}))
    order by aangemaakt_op desc limit 1`;
  return s && BADGE_CIJFERS.includes(s.cijfer) ? { cijfer: s.cijfer, op: new Date(s.klaar_op) } : null;
}
