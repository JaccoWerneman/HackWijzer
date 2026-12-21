import { NextResponse } from 'next/server';
import { getScan } from '@/lib/scans';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await getScan(id);
  if (!s) return NextResponse.json({ error: 'Dit rapport bestaat niet (meer). Rapporten bewaren we 90 dagen.' }, { status: 404 });
  return NextResponse.json(s, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
