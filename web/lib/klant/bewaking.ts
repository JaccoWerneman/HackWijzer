import 'server-only';
import { db } from '@/lib/db';
import type { Lek } from '@/lib/stappenplan';

/** Staan de tabellen uit db/007_bewaking.sql er al? Zo kan de site eerder live dan de database. */
let tabellen = false;
export async function bewakingAan() {
  if (!tabellen) {
    const [r] = await db()`select to_regclass('hackwijzer.klant_instellingen') is not null as er`;
    tabellen = Boolean(r.er);
  }
  return tabellen;
}

/** Hetzelfde voor db/008_uitbreiding.sql: hackalarm, nepsite-alarm en de gratis eerste maand. */
let uitbreiding = false;
export async function uitbreidingAan() {
  if (!uitbreiding) {
    const [r] = await db()`select 1 from information_schema.columns where table_schema = 'hackwijzer' and table_name = 'abonnementen' and column_name = 'einde_gemaild_op'`;
    uitbreiding = Boolean(r);
  }
  return uitbreiding;
}

export type Instellingen = { waarschuwingen: boolean; bureau: boolean; naam: string | null; contact: string | null; logo: string | null };

/** logo is een data-URL, zodat hij ook in een pdf komt en nergens openbaar op te vragen is. */
export async function instellingenVan(klantId: string): Promise<Instellingen> {
  const [i] = (await bewakingAan()) ? await db()`select waarschuwingen, bureau, bureau_naam, bureau_contact, logo, logo_type from hackwijzer.klant_instellingen where klant_id = ${klantId}` : [];
  return {
    waarschuwingen: i?.waarschuwingen ?? true, bureau: i?.bureau ?? false, naam: i?.bureau_naam ?? null, contact: i?.bureau_contact ?? null,
    logo: i?.logo ? `data:${i.logo_type};base64,${Buffer.from(i.logo).toString('base64')}` : null,
  };
}

export type Soort = 'lek' | 'certificaat' | 'domein' | 'offline' | 'gehackt' | 'nepsite';
export type Melding = {
  id: string; sleutel: string; soort: Soort; titel: string; aangemaakt_op: Date; opgelost_op: Date | null;
  detail: { soort?: string; slug?: string; naam?: string; versie?: string; lek?: Lek; tot?: string | null; sinds?: string; reden?: string; wat?: string; woorden?: string[]; mail?: boolean };
};
export type Stand = {
  online: boolean | null; online_gezien_op: Date | null; stuk_sinds: Date | null; cert_tot: Date | null;
  domein_tot: Date | null; domein_status: 'onbekend' | 'geen-datum' | 'goed' | 'opgezegd'; lekken_op: Date | null;
  /** Leeg zolang de eerste controle nog niet is geweest. */
  hack_op?: Date | null; google_op?: Date | null; nepsite_op?: Date | null; goedgekeurd?: string[];
};

export async function bewakingVan(websiteId: string): Promise<{ stand: Stand | null; meldingen: Melding[] }> {
  if (!(await bewakingAan())) return { stand: null, meldingen: [] };
  const sql = db();
  const [[stand], meldingen] = await Promise.all([
    sql`select b.* from hackwijzer.bewaking b where b.website_id = ${websiteId}
      and exists (select 1 from hackwijzer.abonnementen a where a.website_id = b.website_id and a.status in ('actief', 'opgezegd') and a.loopt_tot > now())`,
    sql`select id, sleutel, soort, titel, detail, aangemaakt_op, opgelost_op from hackwijzer.meldingen where website_id = ${websiteId}
      order by (opgelost_op is null) desc, aangemaakt_op desc limit 40`,
  ]);
  return { stand: (stand as Stand | undefined) ?? null, meldingen: meldingen as unknown as Melding[] };
}

/** Per website het belangrijkste open signaal, voor het overzicht in het account. */
export async function signalenVan(klantId: string): Promise<Map<string, string>> {
  if (!(await bewakingAan())) return new Map();
  const rijen = await db()`select m.website_id, count(*) filter (where m.soort = 'offline')::int as offline, count(distinct m.titel)::int as n, min(m.titel) as titel
    from hackwijzer.meldingen m join hackwijzer.websites w on w.id = m.website_id
    where w.klant_id = ${klantId} and m.opgelost_op is null
      and exists (select 1 from hackwijzer.abonnementen a where a.website_id = w.id and a.status in ('actief', 'opgezegd') and a.loopt_tot > now())
    group by m.website_id`;
  return new Map(rijen.map((r) => [r.website_id, r.offline ? 'Niet bereikbaar' : r.n === 1 ? r.titel : `${r.n} waarschuwingen`]));
}

export const LOGO_MAX = 400 * 1024;
/** Kijkt naar de inhoud, niet naar de naam. Geen svg: daar kan code in zitten. */
export function logoSoort(b: Uint8Array): string | null {
  const begint = (...x: number[]) => x.every((v, i) => b[i] === v);
  if (begint(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'image/png';
  if (begint(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (begint(0x52, 0x49, 0x46, 0x46) && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}
