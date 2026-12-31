import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ipHash } from '@/lib/iphash';
import { DAG, neemPoging } from '@/lib/rem';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) ?? {};
  const antwoord = body.antwoord === 'ja' ? 'ja' : body.antwoord === 'nee' ? 'nee' : null;
  const scanId = typeof body.scanId === 'string' && /^[0-9a-f-]{36}$/i.test(body.scanId) ? body.scanId : null;
  if (!antwoord || !scanId) return NextResponse.json({ error: 'Ongeldig' }, { status: 400 });
  const cijfer = typeof body.cijfer === 'string' && /^[A-F]$/.test(body.cijfer) ? body.cijfer : null;
  const opmerking = typeof body.opmerking === 'string' ? body.opmerking.trim().slice(0, 500) : '';
  const sql = db();
  const iph = ipHash(req);
  // Boven de grens zeggen we gewoon dankjewel, maar bewaren we niets.
  if ((await neemPoging([{ sleutel: `feedback:${iph}`, max: 10, minuten: 60 }, { sleutel: 'feedback', max: 200, minuten: DAG }])).vol) return NextResponse.json({ ok: true });
  const doel = JSON.stringify({ scan: scanId, cijfer, ...(opmerking ? { opmerking } : {}) });
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', ${'feedback.' + antwoord}, ${doel}, ${iph})`;
  return NextResponse.json({ ok: true });
}
