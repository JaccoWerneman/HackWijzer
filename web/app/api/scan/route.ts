import { after, NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { telBezoek } from '@/lib/bezoek';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';

export const dynamic = 'force-dynamic';

const PER_IP_PER_HOUR = 10;

function ipHash(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'onbekend';
  return createHash('sha256').update((process.env.IP_HASH_SALT || 'hackwijzer') + ip).digest('hex').slice(0, 32);
}

export async function POST(req: NextRequest) {
  let body: { url?: unknown } = {};
  try { body = await req.json(); } catch { /* leeg */ }
  const { host, error } = normalizeHost(body.url);
  if (!host) return NextResponse.json({ error }, { status: 400 });

  const sql = db();
  const iph = ipHash(req);

  const [blocked] = await sql`select 1 from hackwijzer.blocklist where hostnaam = ${host} or hostnaam = ${host.replace(/^www\./, '')}`;
  if (blocked) return NextResponse.json({ error: 'De eigenaar van deze website heeft gevraagd om niet gescand te worden.' }, { status: 403 });

  // Per domein hooguit 1 nieuwe scan per uur: daarna tonen we de laatste uitslag.
  const [recent] = await sql`select id from hackwijzer.scans
    where hostnaam = ${host} and type = 'gratis' and status in ('wacht','bezig','klaar')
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
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'scan.gratis', ${host}, ${iph})`;

  after(() => telBezoek(req, { soort: 'scan' }));

  // Worker wakker maken (gratis Render-dienst slaapt na 15 minuten).
  if (process.env.WORKER_URL) {
    fetch(`${process.env.WORKER_URL.replace(/\/$/, '')}/wake`, { signal: AbortSignal.timeout(2500) }).catch(() => {});
  }
  return NextResponse.json({ id: scan.id });
}
