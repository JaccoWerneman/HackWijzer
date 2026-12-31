'use server';
import { redirect } from 'next/navigation';
import { AANBOD, type Product } from '@/lib/aanbod';
import { sha256 } from '@/lib/beheer/crypto';
import { clientInfo, currentSession } from '@/lib/beheer/session';
import { startBetaling } from '@/lib/betaling';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { huidigeKlant } from '@/lib/klant/sessie';
import { BIJNA_OM, geblokkeerd, klantVoor, maakBestelling } from '@/lib/klant/winkel';
import { magBestellen } from './mag';
import { DAG, neemPoging } from '@/lib/rem';
import { SITE } from '@/lib/site';

export type BestelState = { fout?: string; email?: string; url?: string; product?: string } | null;

export async function bestelAction(_: BestelState, fd: FormData): Promise<BestelState> {
  if (!(await magBestellen())) return { fout: 'Bestellen kan nog niet.' };
  const klant = await huidigeKlant();
  const email = klant?.email ?? String(fd.get('email') ?? '').trim().toLowerCase();
  const url = String(fd.get('url') ?? '').trim();
  const product = String(fd.get('product') ?? '') as Product;
  const terug = { email, url, product };
  if (!Object.hasOwn(AANBOD, product)) return { ...terug, fout: 'Kies wat je wilt bestellen.' };
  if (email.length > 254 || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(email)) return { ...terug, fout: 'Vul een geldig e-mailadres in.' };
  const { host, error } = normalizeHost(url);
  if (!host) return { ...terug, fout: error };
  if (fd.get('akkoord') !== 'ja') return { ...terug, fout: 'Ga akkoord met de voorwaarden om verder te gaan.' };
  if (await geblokkeerd(host)) return { ...terug, fout: 'Deze website staat op de lijst met sites die we niet scannen. Is hij van jou, mail ons dan.' };

  const { ipHash } = await clientInfo();

  const sql = db();
  if (product === 'maand') {
    // De maandprijs geldt na een volledige check, anders kost die check maar één maand.
    const [gehad] = klant ? await sql`select 1 from hackwijzer.bestellingen b where b.klant_id = ${klant.id} and b.hostnaam = ${host} and b.status = 'betaald' and b.herroepen_op is null` : [];
    if (!gehad) return { ...terug, fout: 'Bewaking per maand kan na een volledige check. Kies eerst de volledige check, of neem een jaar: daar zit hij bij.' };
  }
  if (klant && AANBOD[product].elkeDagen) {
    const [loopt] = await sql`select 1 from hackwijzer.abonnementen a join hackwijzer.websites w on w.id = a.website_id
      where w.klant_id = ${klant.id} and w.hostnaam = ${host} and a.status = 'actief' and a.loopt_tot > now()
        and coalesce(to_jsonb(a)->>'proef', 'false') = 'false' and not ${BIJNA_OM(sql)}`;
    if (loopt) return { ...terug, fout: 'Voor deze website loopt al een abonnement. Je ziet het in je account.' };
  }

  const { vol } = await neemPoging([{ sleutel: `bestel:${ipHash}`, max: 10, minuten: 60 }, ...(klant ? [] : [{ sleutel: `bestel-mail:${sha256(email)}`, max: 10, minuten: DAG }])]);
  if (vol) return { ...terug, fout: 'Je hebt al een paar bestellingen gestart. Probeer het later opnieuw.' };
  // Niet ingelogd: dan weten we nog niet of het adres echt van deze persoon is. De website komt dan pas na betaling in het account.
  const b = await maakBestelling(klant?.id ?? (await klantVoor(email)), host, product, Boolean(klant));
  // Bestelt een ingelogde beheerder, dan is het een test en telt hij niet mee als omzet (db/010_storing.sql).
  if ((await currentSession())?.stap === 'klaar') await sql`update hackwijzer.bestellingen set test = true where id = ${b.id}`.catch((e) => console.error('test:', e.message));
  const status = `/bestellen/${b.id}`;
  const betaling = await startBetaling({ id: b.id, nummer: b.nummer, bedragCent: AANBOD[product].cent, omschrijving: `Hackwijzer ${AANBOD[product].naam.toLowerCase()} ${host}`, terugUrl: SITE.url + status });
  redirect(betaling?.url ?? status);
}
