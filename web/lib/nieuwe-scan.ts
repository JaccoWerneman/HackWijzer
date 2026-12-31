import 'server-only';
import type { ISql } from 'postgres';
import { db } from '@/lib/db';
import { hoofddomein } from '@/lib/host';
import { opSlot } from '@/lib/rem';

// Grenzen voor de gratis scan. Per aansluiting is niet genoeg: een aanvaller gebruikt er honderden tegelijk.
export const PER_IP_PER_UUR = 10;
export const PER_IP_PER_DAG = 50;
/** Alle subdomeinen samen, zodat niemand via a1, a2, a3.voorbeeld.nl onze scanner op één eigenaar af kan sturen. */
export const PER_DOMEIN_PER_UUR = 20;
export const MAX_WACHTEND = 60;
/** Ook omdat de database maar 500 MB groot mag worden en we een rapport 90 dagen bewaren. */
export const PER_DAG = 1000;

type Uitkomst = { id: string; hergebruikt?: true } | { fout: string; status: 429 | 503 };

async function bestaandOfVol(sql: ISql<{}>, host: string, iph: string): Promise<Uitkomst | null> {
  // Per webadres hooguit 1 nieuwe scan per uur: daarna tonen we de laatste uitslag.
  const [recent] = await sql`select id from hackwijzer.scans
    where hostnaam = ${host} and type = 'gratis' and (status in ('wacht','bezig','klaar') or (status = 'mislukt' and resultaat is not null))
      and aangemaakt_op > now() - interval '1 hour'
    order by aangemaakt_op desc limit 1`;
  if (recent) return { id: recent.id, hergebruikt: true };

  const domein = hoofddomein(host);
  const [n] = await sql`select
      count(*) filter (where aanvrager_ip_hash = ${iph} and aangemaakt_op > now() - interval '1 hour')::int as uur,
      count(*) filter (where aanvrager_ip_hash = ${iph})::int as dag,
      count(*) filter (where (hostnaam = ${domein} or hostnaam like ${'%.' + domein}) and aangemaakt_op > now() - interval '1 hour')::int as domein,
      count(*) filter (where status = 'wacht')::int as wachtend, count(*)::int as samen
    from hackwijzer.scans where type = 'gratis' and aangemaakt_op > now() - interval '1 day'`;
  if (n.uur >= PER_IP_PER_UUR) return { fout: 'Je hebt het afgelopen uur al veel scans gedaan. Probeer het over een uur opnieuw.', status: 429 };
  if (n.dag >= PER_IP_PER_DAG) return { fout: 'Je hebt vandaag al veel scans gedaan. Probeer het morgen opnieuw.', status: 429 };
  if (n.domein >= PER_DOMEIN_PER_UUR) return { fout: `Er zijn het afgelopen uur al veel scans gedaan van adressen onder ${domein}. Probeer het over een uur opnieuw.`, status: 429 };
  if (n.wachtend >= MAX_WACHTEND) return { fout: 'Het is nu erg druk. Probeer het over een paar minuten opnieuw.', status: 503 };
  if (n.samen >= PER_DAG) return { fout: 'Er zijn vandaag te veel scans gedaan. Probeer het later opnieuw.', status: 503 };
  return null;
}

/** Zet een gratis scan in de wachtrij, geeft de scan van het afgelopen uur terug, of zegt waarom het niet kan. */
export async function nieuweScan(host: string, iph: string): Promise<Uitkomst> {
  const al = await bestaandOfVol(db(), host, iph); // eerst zonder slot, zodat een stortvloed geen verbindingen bezet houdt
  if (al) return al;
  return db().begin(async (sql) => {
    await opSlot(sql, 'gratis-scan');
    const toch = await bestaandOfVol(sql, host, iph);
    if (toch) return toch;
    const [scan] = await sql`insert into hackwijzer.scans (hostnaam, aanvrager_ip_hash) values (${host}, ${iph}) returning id`;
    // Zonder het adres: dat staat al bij de scan, die we na 90 dagen wissen. Dit logboek bewaren we langer.
    await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'scan.gratis', null, ${iph})`;
    return { id: scan.id as string };
  });
}
