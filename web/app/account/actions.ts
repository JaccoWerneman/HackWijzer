'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { werkIncassosBijStil } from '@/lib/betaling';
import { bewakingAan, uitbreidingAan } from '@/lib/klant/bewaking';
import { eisKlant, logUit } from '@/lib/klant/sessie';
import { geblokkeerd, maakWorkerWakker, startCheck, UUID, websiteVoor, zegOp } from '@/lib/klant/winkel';
import { neemPoging } from '@/lib/rem';
import { heeftPlan } from '@/lib/stappenplan';

export type ActieState = { fout?: string } | null;
const id = (fd: FormData, k = 'id') => { const v = String(fd.get(k) ?? ''); return UUID.test(v) ? v : null; };

export async function websiteToevoegenAction(_: ActieState, fd: FormData): Promise<ActieState> {
  const k = await eisKlant();
  const { host, error } = normalizeHost(fd.get('url'));
  if (!host) return { fout: error };
  if (await geblokkeerd(host)) return { fout: 'Deze website staat op de lijst met sites die we niet scannen.' };
  const [{ n }] = await db()`select count(*)::int as n from hackwijzer.websites where klant_id = ${k.id}`;
  if (n >= 50) return { fout: 'Je hebt al 50 websites. Mail ons als je er meer beheert.' };
  redirect(`/account/website/${await websiteVoor(k.id, host)}`);
}

export async function websiteWeghalenAction(_: ActieState, fd: FormData): Promise<ActieState> {
  const k = await eisKlant();
  const w = id(fd);
  if (!w) return null;
  if (fd.get('zeker') !== 'ja') return { fout: 'Vink aan dat je het zeker weet.' };
  const [loopt] = await db()`select 1 from hackwijzer.abonnementen where website_id = ${w} and klant_id = ${k.id} and product = 'maand' and status = 'actief' and loopt_tot > now()
    and coalesce(to_jsonb(abonnementen)->>'proef', 'false') = 'false'`;
  if (loopt) return { fout: 'Voor deze website loopt nog bewaking per maand. Zeg die eerst op bij Mijn websites. Daarna kun je de website verwijderen.' };
  await db()`delete from hackwijzer.websites where id = ${w} and klant_id = ${k.id}`;
  await werkIncassosBijStil();
  redirect('/account');
}

export async function bewijsAction(fd: FormData) {
  const k = await eisKlant();
  const w = id(fd);
  if (!w) return;
  // Elke controle bezoekt de website. Zonder grens kan iemand onze scanner daarmee op andermans site af blijven sturen.
  if ((await neemPoging([{ sleutel: `bewijs:${k.id}`, max: 20, minuten: 60 }])).vol) {
    await db()`update hackwijzer.websites set bewijs_melding = 'Je hebt het afgelopen uur al vaak laten controleren. Probeer het over een uur opnieuw.'
      where id = ${w} and klant_id = ${k.id} and bewijs_status in ('open', 'mislukt')`;
    revalidatePath(`/account/website/${w}`);
    return;
  }
  await db()`update hackwijzer.websites set bewijs_status = 'controleren', bewijs_melding = null,
      -- Was het bewijs goed en is het nu weg, dan geeft de worker een week uitstel (worker/src/klantwerk.js).
      bewijs_weg_op = case when bewijs_status = 'goed' then coalesce(bewijs_weg_op, now()) end where id = ${w} and klant_id = ${k.id} and bewijs_status <> 'controleren'`;
  await maakWorkerWakker();
  revalidatePath(`/account/website/${w}`);
}

export async function checkAction(_: ActieState, fd: FormData): Promise<ActieState> {
  const k = await eisKlant();
  const w = id(fd);
  if (!w) return null;
  const fout = await startCheck(k.id, w);
  if (fout) return { fout };
  revalidatePath(`/account/website/${w}`);
  return null;
}

export async function taakAction(websiteId: string, sleutel: string, gedaan: boolean) {
  const k = await eisKlant();
  if (!UUID.test(websiteId) || !heeftPlan(sleutel)) return;
  const sql = db();
  if (gedaan) {
    await sql`insert into hackwijzer.taken (website_id, sleutel) select id, ${sleutel} from hackwijzer.websites where id = ${websiteId} and klant_id = ${k.id} on conflict do nothing`;
  } else {
    await sql`delete from hackwijzer.taken where sleutel = ${sleutel} and website_id in (select id from hackwijzer.websites where id = ${websiteId} and klant_id = ${k.id})`;
  }
}

export async function opzeggenAction(fd: FormData) {
  const k = await eisKlant();
  const a = id(fd);
  if (!a) return;
  await zegOp(k.id, a);
  await werkIncassosBijStil();
  revalidatePath('/account');
}

export async function meldingenAction(fd: FormData) {
  const k = await eisKlant();
  await db()`update hackwijzer.klanten set meldingen = ${fd.get('aan') === '1'} where id = ${k.id}`;
  revalidatePath('/account');
}

export async function waarschuwingenAction(fd: FormData) {
  const k = await eisKlant();
  if (!(await bewakingAan())) return;
  const aan = fd.get('aan') === '1';
  await db()`insert into hackwijzer.klant_instellingen (klant_id, waarschuwingen) values (${k.id}, ${aan})
    on conflict (klant_id) do update set waarschuwingen = excluded.waarschuwingen, bijgewerkt_op = now()`;
  revalidatePath('/account');
}

/** De klant herkent wat we meldden. We sluiten de melding en beginnen er niet meer over. */
export async function kloptAction(fd: FormData) {
  const k = await eisKlant();
  const m = id(fd);
  if (!m || !(await uitbreidingAan())) return;
  const website = await db().begin(async (sql) => {
    const [r] = await sql`update hackwijzer.meldingen m set opgelost_op = coalesce(m.opgelost_op, now()) from hackwijzer.websites w
      where m.id = ${m} and w.id = m.website_id and w.klant_id = ${k.id} and m.soort in ('gehackt', 'nepsite') and m.sleutel <> 'google' returning m.website_id, m.sleutel`;
    if (r) await sql`update hackwijzer.bewaking set goedgekeurd = array_append(array_remove(goedgekeurd, ${r.sleutel}), ${r.sleutel}) where website_id = ${r.website_id}`;
    return r?.website_id as string | undefined;
  });
  if (website) revalidatePath(`/account/website/${website}`);
}

export async function uitloggenAction(fd: FormData) {
  await logUit(fd.get('overal') === '1');
  redirect('/inloggen');
}

export async function accountVerwijderenAction(_: ActieState, fd: FormData): Promise<ActieState> {
  const k = await eisKlant();
  if (String(fd.get('email') ?? '').trim().toLowerCase() !== k.email.toLowerCase()) return { fout: 'Typ je e-mailadres precies over om te bevestigen.' };
  await logUit(true);
  await db()`delete from hackwijzer.klanten where id = ${k.id}`;
  await werkIncassosBijStil();
  redirect('/');
}
