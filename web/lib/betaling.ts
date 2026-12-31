import 'server-only';
import { AANBOD, type Product } from '@/lib/aanbod';
import { db } from '@/lib/db';
import { activeerBestelling, noteerTeVeelBetaald, trekBestellingIn, verlengAbonnement } from '@/lib/klant/winkel';
import { stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { bedrag, mollie, type MollieAbonnement, type MollieBetaling, mollieModus, mollieOfNull } from '@/lib/mollie';
import { SITE } from '@/lib/site';

// Betalen via Mollie. Staat aan zodra MOLLIE_API_KEY is ingevuld en db/012_mollie.sql is gedraaid.
//
// - Volledige check en bewaking per jaar: één losse betaling.
// - Bewaking per maand: de eerste betaling geeft een machtiging, daarna schrijft Mollie elke maand af (een "subscription").
// - Mollie meldt elke verandering bij /api/betaling. De melding bevat alleen een nummer; de stand vragen we zelf op.
// - Met een testsleutel (test_...) kan alleen een ingelogde beheerder betalen. Anders kreeg een klant alles gratis.

let tabellen = false;
export async function betalingAangesloten() {
  if (!mollieModus()) return false;
  if (!tabellen) {
    const [r] = await db()`select to_regclass('hackwijzer.incassos') is not null as er`;
    tabellen = Boolean(r.er);
  }
  return tabellen;
}

// Het id van de bestelling staat in het adres. Dat is niet te raden, dus een robot kan ons Mollie niet laten bestoken met nepmeldingen.
const webhook = (bestellingId: string) => `${SITE.url}/api/betaling?bestelling=${bestellingId}`;
const datumNl = (d: Date) => d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
/** JJJJ-MM-DD in Nederlandse tijd. */
const dag = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });

/** Geeft het betaaladres van een open bestelling. Loopt er al een betaling, dan krijg je die terug. Null: er valt niets te betalen. */
export async function startBetaling(bestellingId: string): Promise<string | null> {
  if (!(await betalingAangesloten())) return null;
  const sql = db();
  const modus = mollieModus()!;
  const [b] = await sql`select * from hackwijzer.bestellingen where id = ${bestellingId} and status = 'open' and klant_id is not null`;
  if (!b || (modus === 'test' && !b.test)) return null;

  if (b.mollie_betaling && b.mollie_modus === modus) {
    const p = await mollieOfNull<MollieBetaling>(`/payments/${b.mollie_betaling}`);
    if (p?.status === 'paid') { await verwerkBetaling(p); return null; }
    if (p && ['open', 'pending', 'authorized'].includes(p.status)) return p._links.checkout?.href ?? null;
  }

  // Bij een maandabonnement hangt de machtiging aan een klant bij Mollie. We geven geen e-mailadres mee; dat is niet nodig.
  let klant: string | null = null;
  if (b.product === 'maand') {
    klant = b.mollie_modus === modus ? b.mollie_klant : null;
    klant ??= (await mollie<{ id: string }>('POST', '/customers', { name: `Bestelling ${b.nummer}` }, `klant-${b.id}`)).id;
    await sql`update hackwijzer.bestellingen set mollie_klant = ${klant}, mollie_modus = ${modus} where id = ${b.id}`;
  }
  const p = await mollie<MollieBetaling>('POST', '/payments', {
    amount: bedrag(b.bedrag_cent), description: `Hackwijzer ${b.nummer}: ${AANBOD[b.product as Product].naam.toLowerCase()} ${b.hostnaam}`.slice(0, 255),
    redirectUrl: `${SITE.url}/bestellen/${b.id}`, webhookUrl: webhook(b.id), locale: 'nl_NL', metadata: { bestelling: b.id },
    ...(klant ? { customerId: klant, sequenceType: 'first' } : {}),
  });
  await sql`update hackwijzer.bestellingen set mollie_betaling = ${p.id}, mollie_modus = ${modus} where id = ${b.id}`;
  return p._links.checkout?.href ?? null;
}

/** Vraagt de stand van een open bestelling op, voor als de klant terug is voordat de melding van Mollie er is. */
export async function kijkBetaling(bestellingId: string): Promise<MollieBetaling['status'] | null> {
  if (!(await betalingAangesloten())) return null;
  const [b] = await db()`select mollie_betaling from hackwijzer.bestellingen where id = ${bestellingId} and status = 'open' and mollie_betaling is not null and mollie_modus = ${mollieModus()}`;
  if (!b) return null;
  const p = await mollieOfNull<MollieBetaling>(`/payments/${b.mollie_betaling}`);
  if (p) await verwerkBetaling(p);
  return p?.status ?? null;
}

/** Melding van Mollie. Een nummer dat we niet kennen, negeren we. Een fout gooien we door: dan probeert Mollie het later opnieuw. */
export async function verwerkMelding(betalingId: string, bestellingId: string) {
  if (!(await betalingAangesloten())) throw new Error('betaling staat uit');
  const [er] = await db()`select 1 from hackwijzer.bestellingen where id = ${bestellingId}`;
  if (!er) return;
  const p = await mollieOfNull<MollieBetaling>(`/payments/${betalingId}`);
  if (p) await verwerkBetaling(p);
}

/** Mag vaker met dezelfde betaling worden aangeroepen. */
async function verwerkBetaling(p: MollieBetaling) {
  const sql = db();
  const [i] = p.subscriptionId ? await sql`select bestelling_id from hackwijzer.incassos where id = ${p.subscriptionId}` : [];
  const id = i?.bestelling_id ?? p.metadata?.bestelling;
  // Het Mollie-account kan ook betalingen van andere sites hebben.
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return;
  const [b] = await sql`select id, status, bedrag_cent, betaal_ref, mollie_betaling, test from hackwijzer.bestellingen where id = ${id}`;
  if (!b) { if (p.status === 'paid') console.error('betaling zonder bestelling:', p.id); return; }
  if (p.mode === 'test' && !b.test) return;

  if (p.status === 'failed' && p.subscriptionId) return meldMislukt(p.subscriptionId);
  if (p.status !== 'paid') return;
  const verwacht = bedrag(b.bedrag_cent);
  if (p.amount.currency !== verwacht.currency || p.amount.value !== verwacht.value) { console.error('betaling met ander bedrag:', p.id); return; }

  if (p.subscriptionId) await verlengAbonnement(b.id, p.id);
  else if (b.status === 'open') await activeerBestelling(b.id, p.id); // ook als het account intussen weg is: dan krijgt Beheer een mail
  else if (b.betaal_ref === null && b.mollie_betaling === p.id) {
    // Al met de hand op betaald gezet in Beheer: alleen het kenmerk vastleggen.
    await sql`update hackwijzer.bestellingen set betaal_ref = ${p.id} where id = ${b.id} and betaal_ref is null`;
  } else if (b.betaal_ref !== p.id) await noteerTeVeelBetaald(b.id, p.id);

  // Helemaal terugbetaald of teruggeboekt. Een deel terug verandert niets aan de toegang.
  if (Number(p.amountRefunded?.value ?? 0) + Number(p.amountChargedBack?.value ?? 0) >= Number(p.amount.value)) {
    const [r] = await sql`select id from hackwijzer.bestellingen where betaal_ref = ${p.id}`;
    if (r) await trekBestellingIn(r.id);
  }
  await werkIncassosBij();
}

/**
 * Zorgt dat Mollie precies afschrijft voor de maandabonnementen die lopen: start wat ontbreekt en stopt de rest.
 * Aanroepen na elke verandering. De storingscontrole doet het elke tien minuten nog eens, voor als Mollie even weg was.
 */
export async function werkIncassosBij() {
  if (!(await betalingAangesloten())) return;
  const fout = await db().begin(async (sql) => {
    // Eén tegelijk. Komen twee meldingen samen binnen, dan start anders voor beide een incasso.
    await sql`select pg_advisory_xact_lock(hashtext('hackwijzer.incassos'))`;
    const modus = mollieModus()!;
    let fout: Error | null = null;
    const probeer = async (f: () => Promise<unknown>) => { try { await f(); } catch (e) { fout ??= e as Error; } };

    const weg = await sql`select i.id, i.mollie_klant from hackwijzer.incassos i where i.modus = ${modus} and i.gestopt_op is null and not exists (
      select 1 from hackwijzer.abonnementen a where a.bestelling_id = i.bestelling_id and a.product = 'maand' and a.status = 'actief' and a.loopt_tot > now())`;
    for (const i of weg) await probeer(async () => {
      const pad = `/customers/${i.mollie_klant}/subscriptions/${i.id}`;
      const s = await mollieOfNull<MollieAbonnement>(pad);
      if (s && s.status !== 'canceled' && s.status !== 'completed') await mollie('DELETE', pad);
      await sql`update hackwijzer.incassos set gestopt_op = now() where id = ${i.id}`;
    });

    const nieuw = await sql`select b.id, b.nummer, b.hostnaam, b.bedrag_cent, b.mollie_klant, a.betaald_tot
      from hackwijzer.bestellingen b join hackwijzer.abonnementen a on a.bestelling_id = b.id
      where a.product = 'maand' and a.status = 'actief' and a.loopt_tot > now() and a.betaald_tot is not null
        and b.status = 'betaald' and b.betaal_ref is not null and b.mollie_klant is not null and b.mollie_modus = ${modus}
        and not exists (select 1 from hackwijzer.incassos i where i.bestelling_id = b.id)`;
    for (const b of nieuw) await probeer(async () => {
      const pad = `/customers/${b.mollie_klant}/subscriptions`;
      // Lukte het aanmaken eerder wel maar het opslaan niet, dan staat hij er al. Deze klant hoort bij één bestelling.
      const al = await mollie<{ _embedded: { subscriptions: MollieAbonnement[] } }>('GET', pad);
      const s = al._embedded.subscriptions.find((x) => x.status !== 'canceled' && x.status !== 'completed') ?? await mollie<MollieAbonnement>('POST', pad, {
        amount: bedrag(b.bedrag_cent), interval: '1 month', startDate: dag(new Date(Math.max(Date.now(), b.betaald_tot.getTime()))),
        description: `Hackwijzer ${b.nummer}: bewaking ${b.hostnaam}`, webhookUrl: webhook(b.id), metadata: { bestelling: b.id },
      }, `incasso-${b.id}`);
      await sql`insert into hackwijzer.incassos (id, bestelling_id, mollie_klant, modus) values (${s.id}, ${b.id}, ${b.mollie_klant}, ${modus}) on conflict do nothing`;
    });
    return fout as Error | null;
  });
  if (fout) throw fout;
}

/** Voor acties van klanten: lukt het nu niet, dan pakt de storingscontrole het binnen tien minuten op. */
export const werkIncassosBijStil = () => werkIncassosBij().catch((e) => console.error('incasso:', (e as Error).message));

/** Mollie probeert een mislukte afschrijving zelf nog een paar keer. De klant krijgt hooguit één mail per maand. */
async function meldMislukt(incassoId: string) {
  const [r] = await db()`update hackwijzer.incassos i set mislukt_gemaild_op = now()
    from hackwijzer.abonnementen a, hackwijzer.klanten k, hackwijzer.websites w
    where i.id = ${incassoId} and a.bestelling_id = i.bestelling_id and a.status = 'actief' and k.id = a.klant_id and w.id = a.website_id
      and (i.mislukt_gemaild_op is null or i.mislukt_gemaild_op < now() - interval '20 days') returning k.email, w.hostnaam, a.loopt_tot`;
  if (!r) return;
  await stuurMail({
    aan: r.email,
    ...maakMail({
      onderwerp: `Afschrijven lukte niet: bewaking van ${r.hostnaam}`, voorproef: 'De bewaking loopt nog even door.', kop: 'Het afschrijven lukte niet',
      blokken: [
        `We konden het maandbedrag voor de bewaking van ${r.hostnaam} niet afschrijven. Vaak staat er dan te weinig geld op de rekening.`,
        `Meestal proberen we het de komende dagen vanzelf opnieuw. Lukt het niet, dan stopt de bewaking op ${datumNl(r.loopt_tot)}. Daarna kun je hem opnieuw bestellen.`,
      ],
      knop: { tekst: 'Naar mijn account', url: `${SITE.url}/account` },
      voet: [`Klopt er iets niet? Mail ons via ${SITE.email}.`],
    }),
  }).catch((e) => console.error('incassomail:', (e as Error).message));
}

/** Betaalt het hele bedrag terug via Mollie en stopt de toegang. Geeft uitleg als het niet kan. */
export async function betaalTerug(bestellingId: string): Promise<{ fout: string } | { nummer: number }> {
  if (!(await betalingAangesloten())) return { fout: 'Mollie is niet aangesloten.' };
  const [b] = await db()`select id, nummer, betaal_ref, mollie_modus from hackwijzer.bestellingen where id = ${bestellingId} and status = 'betaald' and betaal_ref like 'tr\\_%'`;
  if (!b) return { fout: 'Deze bestelling is niet via Mollie betaald of al terugbetaald.' };
  if (b.mollie_modus !== mollieModus()) return { fout: `Deze bestelling hoort bij de ${b.mollie_modus === 'test' ? 'testsleutel' : 'live-sleutel'}. Betaal terug in Mollie zelf.` };
  try {
    const p = await mollie<MollieBetaling>('GET', `/payments/${b.betaal_ref}`);
    // Is er al (een deel) terug, dan alleen de rest. Afronden op centen.
    const rest = Math.round((Number(p.amount.value) - Number(p.amountRefunded?.value ?? 0) - Number(p.amountChargedBack?.value ?? 0)) * 100);
    if (rest > 0) await mollie('POST', `/payments/${p.id}/refunds`, { amount: bedrag(rest), description: `Hackwijzer ${b.nummer} terugbetaald`, metadata: { bestelling: b.id } }, `terug-${b.id}`);
  } catch (e) {
    console.error('terugbetalen:', (e as Error).message);
    return { fout: `Terugbetalen lukte niet. ${(e as Error).message}` };
  }
  await trekBestellingIn(b.id);
  await werkIncassosBijStil();
  return { nummer: Number(b.nummer) };
}
