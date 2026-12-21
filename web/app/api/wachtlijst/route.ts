import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

function ipHash(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'onbekend';
  return createHash('sha256').update((process.env.IP_HASH_SALT || 'hackwijzer') + ip).digest('hex').slice(0, 32);
}

export async function POST(req: NextRequest) {
  let body: { email?: unknown; url?: unknown; scanId?: unknown; interesse?: unknown; klik?: unknown; cijfer?: unknown } = {};
  try { body = await req.json(); } catch { /* leeg */ }
  const interesse = ['eenmalig', 'herstel', 'maandelijks'].includes(String(body.interesse)) ? String(body.interesse) : 'eenmalig';

  // Alleen een klik op een knop tellen (zonder e-mail), om te meten wat mensen willen.
  if (body.klik === true) {
    const cijfer = /^[A-F]$/.test(String(body.cijfer)) ? String(body.cijfer) : '?';
    await db()`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', ${'klik.' + interesse}, ${cijfer}, ${ipHash(req)})`;
    return NextResponse.json({ ok: true });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ error: 'Vul een geldig e-mailadres in.' }, { status: 400 });
  }
  const host = (body.url ? normalizeHost(body.url).host : null) ?? null;
  const scanId = typeof body.scanId === 'string' && UUID.test(body.scanId) ? body.scanId : null;

  const sql = db();
  const iph = ipHash(req);
  const [{ n }] = await sql`select count(*)::int as n from hackwijzer.audit_log
    where ip_hash = ${iph} and actie = 'wachtlijst' and tijdstip > now() - interval '1 hour'`;
  if (n >= 5) return NextResponse.json({ error: 'Je hebt je al een paar keer aangemeld. Probeer het later nog eens.' }, { status: 429 });

  await sql`insert into hackwijzer.wachtlijst (email, hostnaam, scan_id, interesse, ip_hash)
    values (${email}, ${host}, ${scanId}, ${interesse}, ${iph})
    on conflict (lower(email), coalesce(hostnaam, '')) do update set interesse = excluded.interesse`;
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'wachtlijst', ${host}, ${iph})`;
  return NextResponse.json({ ok: true });
}
