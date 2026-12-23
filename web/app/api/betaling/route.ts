import { NextRequest, NextResponse } from 'next/server';
import { verwerkMelding } from '@/lib/betaling';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Mollie meldt hier dat er iets met een betaling is veranderd. Er staat alleen een nummer in; de stand vragen we zelf op,
// dus een nepmelding kan niets. Bij een fout geven we 500 terug: dan probeert Mollie het tot 26 uur later opnieuw.
export async function POST(req: NextRequest) {
  const id = (await req.formData().catch(() => null))?.get('id');
  if (typeof id !== 'string' || !/^tr_\w{1,60}$/.test(id)) return NextResponse.json({ ok: true });
  try {
    await verwerkMelding(id);
  } catch (e) {
    console.error('betaalmelding:', (e as Error).message);
    return NextResponse.json({ error: 'Later opnieuw' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
