import { NextRequest, NextResponse } from 'next/server';
import { meldAf } from '@/lib/herscan';

export const dynamic = 'force-dynamic';

// De afmeldknop van het mailprogramma zelf (List-Unsubscribe) stuurt een POST zonder dat iemand de site opent.
export async function POST(req: NextRequest) {
  await meldAf(req.nextUrl.searchParams.get('code') ?? '');
  return NextResponse.json({ ok: true });
}

// Oudere mailprogramma's openen dezelfde link gewoon. Dan tonen we de pagina met de knop.
export function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code') ?? '';
  return NextResponse.redirect(new URL(`/herscan/afmelden/${encodeURIComponent(code) || 'x'}`, req.url));
}
