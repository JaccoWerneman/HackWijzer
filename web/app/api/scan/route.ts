import { after, NextRequest, NextResponse } from 'next/server';
import { telBezoek } from '@/lib/bezoek';
import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { ipHash } from '@/lib/iphash';
import { maakWorkerWakker } from '@/lib/klant/winkel';

export const dynamic = 'force-dynamic';

const PER_IP_PER_HOUR = 10;

export async function POST(req: NextRequest) {
  let body: { url?: unknown } = {};
  try { body = (await req.json()) ?? {}; } catch { /* leeg */ }
  const { host, error } = normalizeHost(body.url);
  if (!host) return NextResponse.json({ error }, { status: 400 });

  const sql = db();
  const iph = ipHash(req);

  const [{ dicht }] = await sql`select ${geblokkeerdSql(sql, host)} as dicht`;
  if (dicht) return NextResponse.json({ error: 'De eigenaar van deze website heeft gevraagd om niet gescand te worden.' }, { status: 403 });

  // Per domein hooguit 1 nieuwe scan per uur: daarna tonen we de laatste uitslag.
  const [recent] = await sql`select id from hackwijzer.scans
    where hostnaam = ${host} and type = 'gratis' and (status in ('wacht','bezig','klaar') or (status = 'mislukt' and resultaat is not null))
      and aangemaakt_op > now() - interval '1 hour'
    order by aangemaakt_op desc limit 1`;
  if (recent) {
    after(() => telBezoek(req, { soort: 'scan' }));
    return NextResponse.json({ id: recent.id, hergebruikt: true });
  }

  const [{ n }] = await sql`select count(*)::int as n from hackwijzer.scans
    where aanvrager_ip_hash = ${iph} and aangemaakt_op > now() - interval '1 hour'`;
  if (n >= PER_IP_PER_HOUR) {
    return NextResponse.json({ error: 'Je hebt het afgelopen uur al veel scans gedaan. Probeer het over een uur opnieuw.' }, { status: 429 });
  }

  const [scan] = await sql`insert into hackwijzer.scans (hostnaam, aanvrager_ip_hash) values (${host}, ${iph}) returning id`;
  // Zonder het adres: dat staat al bij de scan, die we na 90 dagen wissen. Dit logboek bewaren we langer.
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'scan.gratis', null, ${iph})`;

  after(() => telBezoek(req, { soort: 'scan' }));

  after(maakWorkerWakker); // de gratis dienst bij Render slaapt na 15 minuten
  return NextResponse.json({ id: scan.id });
}
