import { NextResponse } from 'next/server';
import { controleerStoringen, meldDatabaseStuk } from '@/lib/storing';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Elke tien minuten vanuit de database (db/011_wekker.sql) en elke ochtend door Vercel (vercel.json).
// Geen geheim nodig: het antwoord zegt niets en vaker aanroepen heeft geen effect.
export async function GET() {
  try {
    await controleerStoringen();
  } catch (e) {
    console.error('storingscontrole:', (e as Error).message);
    const bereikbaar = await db()`select 1`.then(() => true, () => false);
    if (!bereikbaar) await meldDatabaseStuk().catch((x) => console.error('storingsmail:', (x as Error).message));
  }
  return NextResponse.json({ ok: true });
}
