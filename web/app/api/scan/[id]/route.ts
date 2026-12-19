import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Onbekend rapport' }, { status: 404 });
  const sql = db();
  const [s] = await sql`select id, hostnaam, status, huidige_stap, cijfer, punten, resultaat, fout, aangemaakt_op, klaar_op,
      (select count(*)::int from hackwijzer.scans w where w.status = 'wacht' and w.aangemaakt_op < s.aangemaakt_op) as voor_jou
    from hackwijzer.scans s where id = ${id}`;
  if (!s) return NextResponse.json({ error: 'Dit rapport bestaat niet (meer). Rapporten bewaren we 90 dagen.' }, { status: 404 });
  return NextResponse.json(s, { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
