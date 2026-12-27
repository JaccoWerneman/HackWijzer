import { after, NextRequest, NextResponse } from 'next/server';
import { telBezoek } from '@/lib/bezoek';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { ipHash } from '@/lib/iphash';
import { meldAanWachtlijst } from '@/lib/wachtlijst';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
const KLIKKEN_PER_UUR = 20; // per IP-adres
const KLIKKEN_PER_DAG = 2000; // van iedereen samen

export async function POST(req: NextRequest) {
  let body: { email?: unknown; url?: unknown; scanId?: unknown; interesse?: unknown; klik?: unknown; cijfer?: unknown } = {};
  try { body = (await req.json()) ?? {}; } catch { /* leeg */ }
  const interesse = ['eenmalig', 'herstel', 'maandelijks'].includes(String(body.interesse)) ? String(body.interesse) : 'eenmalig';

  // Alleen een klik op een knop tellen (zonder e-mail), om te meten wat mensen willen.
  if (body.klik === true) {
    const cijfer = /^[A-F]$/.test(String(body.cijfer)) ? String(body.cijfer) : '?';
    const iph = ipHash(req);
    // Met een grens, anders kan iemand de database volschrijven. Erboven tellen we stil niet meer mee.
    await db()`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) select 'bezoeker', ${'klik.' + interesse}, ${cijfer}, ${iph}
      where (select count(*) from hackwijzer.audit_log where ip_hash = ${iph} and actie like 'klik.%' and tijdstip > now() - interval '1 hour') < ${KLIKKEN_PER_UUR}
        and (select count(*) from hackwijzer.audit_log where actie like 'klik.%' and tijdstip > now() - interval '1 day') < ${KLIKKEN_PER_DAG}`;
    return NextResponse.json({ ok: true });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Vul een geldig e-mailadres in.' }, { status: 400 });
  }
  const host = (body.url ? normalizeHost(body.url).host : null) ?? null;
  const scanId = typeof body.scanId === 'string' && UUID.test(body.scanId) ? body.scanId : null;

  const uit = await meldAanWachtlijst({ email, host, scanId, interesse, ipHash: ipHash(req) });
  if ('fout' in uit) return NextResponse.json({ error: uit.fout }, { status: uit.status });
  after(() => telBezoek(req, { soort: 'aanmelding' }));
  return NextResponse.json({ ok: true, bevestigen: uit.bevestigen });
}
