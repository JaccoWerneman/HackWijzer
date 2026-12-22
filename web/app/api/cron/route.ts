import { NextRequest, NextResponse } from 'next/server';
import { maakWorkerWakker } from '@/lib/klant/winkel';

export const dynamic = 'force-dynamic';

// Dagelijks (vercel.json). De worker slaapt als er geen bezoek is; wakker geworden zoekt hij zelf uit
// welke websites aan de beurt zijn. Met CRON_SECRET ingesteld stuurt Vercel dat geheim mee.
export async function GET(req: NextRequest) {
  const geheim = process.env.CRON_SECRET;
  if (geheim && req.headers.get('authorization') !== `Bearer ${geheim}`) return NextResponse.json({ error: 'Geen toegang' }, { status: 401 });
  await maakWorkerWakker();
  return NextResponse.json({ ok: true });
}
