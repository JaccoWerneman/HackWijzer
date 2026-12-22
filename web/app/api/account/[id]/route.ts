import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { huidigeKlant } from '@/lib/klant/sessie';
import { UUID } from '@/lib/klant/winkel';

export const dynamic = 'force-dynamic';

/** Stand van zaken van één website, om de pagina te verversen terwijl bewijs of check loopt. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const k = await huidigeKlant();
  const { id } = await params;
  if (!k || !UUID.test(id)) return NextResponse.json({ error: 'Geen toegang' }, { status: 401 });
  const [r] = await db()`select w.bewijs_status, s.status, s.huidige_stap from hackwijzer.websites w
    left join lateral (select status, huidige_stap from hackwijzer.scans where website_id = w.id order by aangemaakt_op desc limit 1) s on true
    where w.id = ${id} and w.klant_id = ${k.id}`;
  if (!r) return NextResponse.json({ error: 'Niet gevonden' }, { status: 404 });
  return NextResponse.json({ bezig: r.bewijs_status === 'controleren' || r.status === 'wacht' || r.status === 'bezig', stap: r.huidige_stap }, { headers: { 'cache-control': 'no-store' } });
}
