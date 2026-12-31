import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';

/** Staat na inloggen bij Beheer op het apparaat van de beheerder, zodat eigen bezoek niet meetelt. */
export const EIGEN_COOKIE = 'hw_eigen';

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|screenshot|monitor|uptime|facebookexternalhit|curl|wget|python|axios|node-fetch|go-http|java\/|okhttp/i;
const MAX_PER_BEZOEKER = 300; // rijen per dag, tegen volspammen
const MAX_PER_DAG = 10_000; // van iedereen samen; een robot die steeds een andere browser opgeeft, telt anders eindeloos door

let zoutVandaag: { dag: string; zout: string } | null = null;

const dagNl = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(new Date());

async function haalZout(dag: string) {
  if (zoutVandaag?.dag === dag) return zoutVandaag.zout;
  const sql = db();
  const nieuw = await sql`insert into hackwijzer.bezoek_zout (dag, zout) values (${dag}, ${randomBytes(32).toString('hex')})
    on conflict (dag) do nothing returning dag`;
  if (nieuw.length) {
    // Eerste telling van de dag: oude geheimen weg en de bewaartermijn van 24 maanden toepassen.
    await sql`delete from hackwijzer.bezoek_zout where dag < ${dag}`;
    await sql`delete from hackwijzer.bezoeken where dag < ${dag}::date - interval '24 months'`;
  }
  const [r] = await sql`select zout from hackwijzer.bezoek_zout where dag = ${dag}`;
  if (!r) throw new Error('geen zout voor vandaag');
  zoutVandaag = { dag, zout: r.zout };
  return zoutVandaag.zout;
}

export type Telling = {
  soort: 'pagina' | 'scan' | 'aanmelding';
  pad?: string | null; bron?: string | null; bronSoort?: string | null; campagne?: string | null;
};

/**
 * Telt een bezoek zonder cookies: de bezoeker is een code uit IP-adres, browser en een geheim dat elke dag wisselt.
 * Gooit nooit een fout: meten mag de site niet stukmaken.
 */
export async function telBezoek(req: Request, t: Telling) {
  try {
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return;
    const h = req.headers;
    const ua = h.get('user-agent') || '';
    if (!ua || BOT.test(ua)) return;
    // Wie in de browser aangeeft niet gevolgd te willen worden, tellen we niet.
    if (h.get('sec-gpc') === '1' || h.get('dnt') === '1') return;
    if ((await cookies()).has(EIGEN_COOKIE)) return;

    const ip = (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'onbekend';
    const dag = dagNl();
    const bezoeker = createHash('sha256').update(`${await haalZout(dag)}|${ip}|${ua}`).digest('hex').slice(0, 24);
    const land = /^[A-Z]{2}$/.test(h.get('x-vercel-ip-country') || '') ? h.get('x-vercel-ip-country') : null;
    const apparaat = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? 'Tablet' : /Mobi|iPhone/i.test(ua) ? 'Telefoon' : 'Computer';

    await db()`insert into hackwijzer.bezoeken (dag, soort, bezoeker, pad, bron, bron_soort, campagne, land, apparaat)
      select ${dag}::date, ${t.soort}, ${bezoeker}, ${t.pad ?? null}, ${t.bron ?? null}, ${t.bronSoort ?? null}, ${t.campagne ?? null}, ${land}, ${apparaat}
      where (select count(*) from hackwijzer.bezoeken where bezoeker = ${bezoeker}) < ${MAX_PER_BEZOEKER}
        and (select count(*) from hackwijzer.bezoeken where dag = ${dag}::date) < ${MAX_PER_DAG}`;
  } catch (e) {
    console.error('bezoek niet geteld:', (e as Error).message);
  }
}
