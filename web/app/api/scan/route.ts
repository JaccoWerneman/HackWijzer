import { after, NextRequest, NextResponse } from 'next/server';
import { telBezoek } from '@/lib/bezoek';
import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { ipHash } from '@/lib/iphash';
import { maakWorkerWakker } from '@/lib/klant/winkel';
import { nieuweScan } from '@/lib/nieuwe-scan';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { url?: unknown } = {};
  try { body = (await req.json()) ?? {}; } catch { /* leeg */ }
  const { host, error } = normalizeHost(body.url);
  if (!host) return NextResponse.json({ error }, { status: 400 });

  const sql = db();
  const iph = ipHash(req);

  const [{ dicht }] = await sql`select ${geblokkeerdSql(sql, host)} as dicht`;
  if (dicht) return NextResponse.json({ error: 'De eigenaar van deze website heeft gevraagd om niet gescand te worden.' }, { status: 403 });

  const uit = await nieuweScan(host, iph);
  if ('fout' in uit) return NextResponse.json({ error: uit.fout }, { status: uit.status });
  after(() => telBezoek(req, { soort: 'scan' }));
  if (uit.hergebruikt) return NextResponse.json({ id: uit.id, hergebruikt: true });
  after(maakWorkerWakker); // de gratis dienst bij Render slaapt na 15 minuten
  return NextResponse.json({ id: uit.id });
}
