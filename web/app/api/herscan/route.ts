import { after, NextRequest, NextResponse } from 'next/server';
import { telBezoek } from '@/lib/bezoek';
import { meldAan } from '@/lib/herscan';
import { ipHash } from '@/lib/iphash';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { email?: unknown; scanId?: unknown; nieuws?: unknown } | null;
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ error: 'Vul een geldig e-mailadres in.' }, { status: 400 });
  const scanId = typeof body?.scanId === 'string' && UUID.test(body.scanId) ? body.scanId : null;
  if (!scanId) return NextResponse.json({ error: 'Dit rapport bestaat niet meer. Doe eerst een nieuwe scan.' }, { status: 400 });

  const fout = await meldAan({ email, scanId, nieuws: body?.nieuws === true, ipHash: ipHash(req) });
  if (fout) return NextResponse.json({ error: fout }, { status: 400 });
  after(() => telBezoek(req, { soort: 'aanmelding' }));
  return NextResponse.json({ ok: true });
}
