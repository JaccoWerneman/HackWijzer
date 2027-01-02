import 'server-only';
import { randomBytes } from 'node:crypto';
import type { ISql } from 'postgres';
import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { AANBOD, HERCONTROLE_DAGEN, PROEF_CHECK_NA_DAGEN, type Product } from '@/lib/aanbod';
import { stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { SITE } from '@/lib/site';
import { uitbreidingAan } from './bewaking';
import { maakInloglink } from './sessie';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const BEDENKTIJD_DAGEN = 14;
const CHECKS_PER_DAG = 6;
/** Een incasso is een paar dagen onderweg en wordt bij te weinig saldo herhaald. Zo lang loopt de bewaking door na de betaalde maand. */
const RESPIJT_DAGEN = 14;
/** Zo lang bewaken we door als het bewijs weg is. Zelfde getal als UITSTEL_DAGEN in worker/src/klantwerk.js. */
export const BEWIJS_UITSTEL_DAGEN = 7;

/** De gewone verbinding, of een transactie. */
type Sql = ISql<{}>;

const nieuweCode = () => 'hw-' + Array.from(randomBytes(24), (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

export async function geblokkeerd(host: string) {
  const sql = db();
  const [b] = await sql`select ${geblokkeerdSql(sql, host)} as ja`;
  return b.ja as boolean;
}

/** Zoekt of maakt de website in het account. */
export async function websiteVoor(klantId: string, host: string, sql: Sql = db()): Promise<string> {
  await sql`insert into hackwijzer.websites (klant_id, hostnaam, bewijs_code) values (${klantId}, ${host}, ${nieuweCode()}) on conflict (klant_id, hostnaam) do nothing`;
  const [w] = await sql`select id from hackwijzer.websites where klant_id = ${klantId} and hostnaam = ${host}`;
  return w.id;
}

export async function klantVoor(email: string): Promise<string> {
  const sql = db();
  await sql`insert into hackwijzer.klanten (email) values (${email}) on conflict (lower(email)) do nothing`;
  const [k] = await sql`select id from hackwijzer.klanten where lower(email) = ${email.toLowerCase()}`;
  return k.id;
}

/** Zonder metWebsite zet activeerBestelling() de website pas na betaling in het account. */
export async function maakBestelling(klantId: string, host: string, product: Product, metWebsite = true) {
  const websiteId = metWebsite ? await websiteVoor(klantId, host) : null;
  const [b] = await db()`insert into hackwijzer.bestellingen (klant_id, website_id, hostnaam, product, bedrag_cent)
    values (${klantId}, ${websiteId}, ${host}, ${product}, ${AANBOD[product].cent}) returning id, nummer`;
  return { id: b.id as string, nummer: Number(b.nummer) };
}

/**
 * De volgende betaalde periode. Loopt er al bewaking, dan begint hij pas als die voorbij is. Respijt telt niet als betaald.
 * terugDagen: zoveel dagen mag het begin in het verleden liggen.
 */
async function nieuwePeriode(sql: Sql, websiteId: string, product: Product, terugDagen = 0): Promise<{ van: Date; tot: Date }> {
  await sql`select 1 from hackwijzer.websites where id = ${websiteId} for update`; // nooit twee betalingen tegelijk
  const duur = product === 'jaar' ? '1 year' : '1 month';
  const [p] = await sql`select van, van + ${duur}::interval as tot from (select greatest(now() - make_interval(days => ${terugDagen}), max(coalesce(betaald_tot, loopt_tot))) as van
    from hackwijzer.abonnementen where website_id = ${websiteId} and status in ('actief', 'opgezegd')) x`;
  return p as unknown as { van: Date; tot: Date };
}

/**
 * Haalt alleen weg wat de klant met deze bestelling kocht en nog niet gebruikte. Was er al bewaking betaald, of liep de
 * gratis maand nog, dan gaat die gewoon verder.
 */
async function trekPeriodeAf(sql: Sql, id: string) {
  const [b] = await sql`select website_id, verlenging_van, periode_van, periode_tot, greatest(periode_van, now()) as rest_van, periode_tot > now() as over from hackwijzer.bestellingen where id = ${id}`;
  if (!b?.periode_tot || !b.website_id) {
    await sql`update hackwijzer.abonnementen set status = 'gestopt', opgezegd_op = coalesce(opgezegd_op, now()) where bestelling_id = ${id} and status <> 'gestopt'`;
    return;
  }
  if (!b.over) {
    // Een oude maand is teruggeboekt of terugbetaald. Dan schrijven we ook geen volgende maanden meer af.
    await sql`update hackwijzer.abonnementen set status = 'opgezegd', opgezegd_op = now(), loopt_tot = greatest(betaald_tot, now()), betaald_tot = null
      where bestelling_id = ${b.verlenging_van ?? id} and status = 'actief' and betaald_tot is not null`;
    return;
  }
  const rest = sql`(${b.periode_tot}::timestamptz - ${b.rest_van}::timestamptz)`;
  // Een periode die hierna zou komen, begint nu eerder.
  await sql`update hackwijzer.bestellingen set periode_van = periode_van - ${rest}, periode_tot = periode_tot - ${rest}
    where website_id = ${b.website_id} and id <> ${id} and periode_van >= ${b.periode_tot}`;
  const [a] = await sql`update hackwijzer.abonnementen set loopt_tot = coalesce(betaald_tot, loopt_tot) - ${rest}, betaald_tot = null, einde_gemaild_op = null
    where website_id = ${b.website_id} and status in ('actief', 'opgezegd') returning id, loopt_tot > now() + interval '1 minute' as loopt`;
  if (!a) return;
  if (!a.loopt) {
    await sql`update hackwijzer.abonnementen set status = 'gestopt', opgezegd_op = coalesce(opgezegd_op, now()) where id = ${a.id}`;
    return;
  }
  // Waar hoort de tijd bij die overblijft? Bij een eerdere bestelling, of bij de gratis maand.
  const [vorige] = await sql`select id, product from hackwijzer.bestellingen where website_id = ${b.website_id} and id <> ${id}
    and status = 'betaald' and herroepen_op is null and periode_tot > now() order by periode_tot desc limit 1`;
  if (vorige) {
    // Een maandabonnement eindigt met de maand die al betaald is. Zo schrijven we na het ongedaan maken niets meer af.
    await sql`update hackwijzer.abonnementen set bestelling_id = ${vorige.id}, product = ${vorige.product}, elke_dagen = ${AANBOD[vorige.product as Product].elkeDagen}, proef = false,
      status = ${vorige.product === 'maand' ? 'opgezegd' : 'actief'}, opgezegd_op = case when ${vorige.product === 'maand'} then coalesce(opgezegd_op, now()) end where id = ${a.id}`;
    return;
  }
  const [check] = await sql`select id from hackwijzer.bestellingen where website_id = ${b.website_id} and product = 'eenmalig' and status = 'betaald' and herroepen_op is null
    order by betaald_op desc limit 1`;
  await sql`update hackwijzer.abonnementen set bestelling_id = ${check?.id ?? null}, product = 'maand', elke_dagen = ${AANBOD.maand.elkeDagen}, proef = true, status = 'actief', opgezegd_op = null where id = ${a.id}`;
}

/** Betaald, maar het account is intussen weg. Bewaar de betaling en laat de storingsmail (lib/storing.ts) Beheer waarschuwen. */
async function betaaldZonderAccount(sql: Sql, id: string, betaalRef: string | null) {
  const [b] = await sql`update hackwijzer.bestellingen set status = 'betaald', betaald_op = now(), betaal_ref = ${betaalRef}
    where id = ${id} and status = 'open' and klant_id is null returning nummer`;
  if (!b) return;
  await sql`insert into hackwijzer.audit_log (actor, actie, doel) values ('betaling', 'bestelling.zonder_account', ${String(b.nummer)})`;
  console.error(`bestelling ${b.nummer}: betaald, maar het account bestaat niet meer`);
}

/**
 * Zet een bestelling op betaald en geeft de klant toegang. Mollie roept dit aan (lib/betaling.ts);
 * het kan ook met de hand op /admin. Twee keer aanroepen heeft geen effect.
 */
export async function activeerBestelling(id: string, betaalRef: string | null) {
  const metProef = await uitbreidingAan();
  const klant = await db().begin(async (sql) => {
    // Besteld zonder in te loggen, of de website intussen uit het account gehaald. Dan zetten we hem er nu in.
    const [los] = await sql`select klant_id, hostnaam from hackwijzer.bestellingen where id = ${id} and status = 'open' and klant_id is not null and website_id is null for update`;
    if (los) await sql`update hackwijzer.bestellingen set website_id = ${await websiteVoor(los.klant_id, los.hostnaam, sql)} where id = ${id}`;
    const [b] = await sql`update hackwijzer.bestellingen set status = 'betaald', betaald_op = now(), betaal_ref = ${betaalRef}
      where id = ${id} and status = 'open' and klant_id is not null and website_id is not null returning *`;
    if (!b) { await betaaldZonderAccount(sql, id, betaalRef); return null; }
    const p = AANBOD[b.product as Product];
    if (p.elkeDagen) {
      const { van, tot } = await nieuwePeriode(sql, b.website_id, b.product);
      await sql`update hackwijzer.bestellingen set periode_van = ${van}, periode_tot = ${tot} where id = ${b.id}`;
      // Loopt er al een abonnement op deze website, dan telt de nieuwe periode erbij op.
      await sql`insert into hackwijzer.abonnementen (klant_id, website_id, bestelling_id, product, elke_dagen, loopt_tot)
        values (${b.klant_id}, ${b.website_id}, ${b.id}, ${b.product}, ${p.elkeDagen}, ${tot})
        on conflict (website_id) where status in ('actief', 'opgezegd') do update set
          bestelling_id = excluded.bestelling_id, product = excluded.product, status = 'actief', opgezegd_op = null,
          elke_dagen = least(hackwijzer.abonnementen.elke_dagen, excluded.elke_dagen),
          loopt_tot = excluded.loopt_tot, betaald_tot = null`;
      // Schrijft Mollie elke maand af, dan houden we apart bij tot wanneer er betaald is. db/012_mollie.sql.
      if (b.product === 'maand' && b.mollie_klant && betaalRef) {
        await sql`update hackwijzer.abonnementen set betaald_tot = loopt_tot, loopt_tot = loopt_tot + make_interval(days => ${RESPIJT_DAGEN}) where website_id = ${b.website_id} and status = 'actief'`;
      }
      // Gaat iemand door na de gratis maand, dan is het vanaf nu een gewoon abonnement.
      if (metProef) {
        await sql`update hackwijzer.abonnementen set einde_gemaild_op = null where website_id = ${b.website_id} and status = 'actief'`;
        await sql`update hackwijzer.abonnementen set proef = false, volgende_check_op = least(volgende_check_op, now() + make_interval(days => elke_dagen))
          where website_id = ${b.website_id} and status = 'actief' and proef`;
      }
    }
    const [k] = await sql`select id, email from hackwijzer.klanten where id = ${b.klant_id}`;
    return { id: k.id as string, email: k.email as string, nummer: Number(b.nummer), hostnaam: b.hostnaam as string, product: b.product as Product, cent: b.bedrag_cent as number, incasso: Boolean(b.product === 'maand' && b.mollie_klant && betaalRef) };
  });
  if (!klant) return false;
  try {
    const link = await maakInloglink(klant.id, 24 * 60);
    await stuurMail({
      aan: klant.email,
      ...maakMail({
        onderwerp: `Je bestelling bij Hackwijzer (nummer ${klant.nummer})`, voorproef: 'Nog één stap voordat de check begint.', kop: 'Bedankt voor je bestelling',
        blokken: [
          { lijst: [{ kop: AANBOD[klant.product].naam, tekst: klant.hostnaam }, { kop: 'Bedrag', tekst: `€ ${(klant.cent / 100).toFixed(2).replace('.', ',')} inclusief btw` }, { kop: 'Bestelnummer', tekst: String(klant.nummer) }] },
          ...(klant.incasso ? [`Vanaf volgende maand schrijven we elke maand € ${(klant.cent / 100).toFixed(2).replace('.', ',')} af van je rekening, tot je opzegt. Opzeggen doe je in je account.`] : []),
          'Voor de check begint, laat je zien dat de website van jou is. Dat kost een paar minuten en we leggen het stap voor stap uit.',
        ],
        knop: { tekst: 'Log in en begin', url: link }, kaleLink: true, na: ['De link werkt één keer, 24 uur lang. Daarna log je in met je e-mailadres.'],
        voet: [
          { tekst: 'Later inloggen?', link: 'Vraag een nieuwe link aan', url: `${SITE.url}/inloggen` },
          { tekst: `Bedacht? Tot ${BEDENKTIJD_DAGEN} dagen na je aankoop kun je hem`, link: 'ongedaan maken', url: `${SITE.url}/herroepen` },
          'Een check is een momentopname en geen garantie dat een website veilig is.',
        ],
      }),
    });
  } catch (e) { console.error('bestelmail:', (e as Error).message); }
  return true;
}

/** Zet een betaling zonder tegenprestatie in Beheer klaar om terug te betalen. Hetzelfde kenmerk telt maar één keer. */
export async function noteerTeVeelBetaald(bestellingId: string, betaalRef: string) {
  await db()`insert into hackwijzer.bestellingen (klant_id, website_id, hostnaam, product, bedrag_cent, status, betaal_ref, betaald_op, herroepen_op, verlenging_van, test, mollie_modus)
    select klant_id, website_id, hostnaam, product, bedrag_cent, 'betaald', ${betaalRef}, now(), now(), id, test, mollie_modus
      from hackwijzer.bestellingen where id = ${bestellingId} on conflict (betaal_ref) do nothing`;
}

/** Volgende geslaagde incasso van een maandabonnement. Hetzelfde kenmerk telt maar één keer. */
export async function verlengAbonnement(bestellingId: string, betaalRef: string) {
  return db().begin(async (sql) => {
    const [n] = await sql`insert into hackwijzer.bestellingen (klant_id, website_id, hostnaam, product, bedrag_cent, status, betaal_ref, betaald_op, verlenging_van, test, mollie_modus)
      select klant_id, website_id, hostnaam, product, bedrag_cent, 'betaald', ${betaalRef}, now(), id, test, mollie_modus
        from hackwijzer.bestellingen where id = ${bestellingId} on conflict (betaal_ref) do nothing returning id, website_id`;
    if (!n) return false;
    // Opgezegd terwijl deze maand al begonnen was: dan hoort de betaling erbij en loopt de bewaking die maand uit.
    const [a] = await sql`select id from hackwijzer.abonnementen where bestelling_id = ${bestellingId} and product = 'maand'
      and (status = 'actief' or (status = 'opgezegd' and opgezegd_op >= betaald_tot)) for update`;
    // Geen abonnement meer: het geld moet terug. Beheer zet zulke bestellingen bovenaan.
    if (!a) { await sql`update hackwijzer.bestellingen set herroepen_op = now() where id = ${n.id}`; return false; }
    // De incasso komt een paar dagen na het begin van de maand binnen. De maand zelf sluit gewoon aan.
    const { van, tot } = await nieuwePeriode(sql, n.website_id, 'maand', RESPIJT_DAGEN);
    await sql`update hackwijzer.bestellingen set periode_van = ${van}, periode_tot = ${tot} where id = ${n.id}`;
    await sql`update hackwijzer.abonnementen set betaald_tot = case when betaald_tot is not null then ${tot}::timestamptz end,
      loopt_tot = ${tot}::timestamptz + make_interval(days => case when betaald_tot is not null and status = 'actief' then ${RESPIJT_DAGEN}::int else 0 end) where id = ${a.id}`;
    return true;
  });
}

/** Opzeggen: de bewaking loopt tot het einde van de betaalde maand. */
export async function zegOp(klantId: string, abonnementId: string) {
  // Is de nieuwe maand al begonnen en de afschrijving nog onderweg, dan blijft het respijt staan.
  await db()`update hackwijzer.abonnementen set status = 'opgezegd', opgezegd_op = now(), loopt_tot = case when betaald_tot > now() then betaald_tot else loopt_tot end
    where id = ${abonnementId} and klant_id = ${klantId} and status = 'actief'`;
}

/** De klant maakt de aankoop ongedaan. Wat hij hiermee kocht, stopt meteen; terugbetalen doet de beheerder. */
export async function herroep(waar: { nummer: number; email: string }) {
  const b = await db().begin(async (sql) => {
    const [r] = await sql`update hackwijzer.bestellingen b set herroepen_op = now() from hackwijzer.klanten k
      where b.nummer = ${waar.nummer} and k.id = b.klant_id and lower(k.email) = ${waar.email.toLowerCase()} and b.status = 'betaald'
        and b.herroepen_op is null and b.betaald_op > now() - make_interval(days => ${BEDENKTIJD_DAGEN}) returning b.id, b.nummer, b.hostnaam, k.email`;
    if (!r) return null;
    await trekPeriodeAf(sql, r.id);
    await sql`insert into hackwijzer.audit_log (actor, actie, doel) values ('klant', 'klant.herroepen', ${String(r.nummer)})`;
    return r;
  });
  if (!b) return false;
  await stuurMail({
    aan: b.email,
    ...maakMail({
      onderwerp: `Je aankoop is ongedaan gemaakt (nummer ${b.nummer})`, voorproef: 'Je krijgt het bedrag binnen 14 dagen terug.', kop: 'Je aankoop is ongedaan gemaakt',
      blokken: [
        { lijst: [{ kop: 'Bestelnummer', tekst: String(b.nummer) }, { kop: 'Website', tekst: b.hostnaam }, { kop: 'Herroeping ontvangen op', tekst: new Date().toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' }) }] },
        'Je krijgt het bedrag binnen 14 dagen terug via dezelfde betaalwijze.',
      ],
    }),
  }).catch((e) => console.error('herroepmail:', e.message));
  return true;
}

/** Terugbetaald (door de beheerder of de betaalprovider). */
export async function trekBestellingIn(id: string) {
  return db().begin(async (sql) => {
    const [b] = await sql`update hackwijzer.bestellingen set status = 'terugbetaald' where id = ${id} and status = 'betaald' returning nummer, hostnaam, herroepen_op`;
    if (!b) return null;
    if (!b.herroepen_op) await trekPeriodeAf(sql, id); // na ongedaan maken is dat al gebeurd
    return b;
  });
}

/** Een jaar bewaking stopt vanzelf. In de laatste dertig dagen kan de klant er een nieuw jaar achteraan bestellen. */
export const BIJNA_OM = (sql: Sql) => sql`(a.product = 'jaar' and a.loopt_tot < now() + interval '30 days')`;

export type Toegang = { mag: boolean; tot: Date | null; via: 'abonnement' | 'eenmalig' | null; bestellingId: string | null; /** de gratis eerste maand */ proef: boolean; /** een jaar dat binnen dertig dagen stopt */ bijnaOm?: boolean };

export async function toegangTot(websiteId: string): Promise<Toegang> {
  const sql = db();
  const [a] = await sql`select *, ${BIJNA_OM(sql)} as bijna_om from hackwijzer.abonnementen a where website_id = ${websiteId} and status in ('actief', 'opgezegd') and loopt_tot > now()`;
  if (a) return { mag: true, tot: a.loopt_tot, via: 'abonnement', bestellingId: null, proef: a.proef === true, bijnaOm: a.bijna_om };
  const [b] = await sql`select id, toegang_tot from hackwijzer.bestellingen where website_id = ${websiteId} and product = 'eenmalig' and status = 'betaald'
      and herroepen_op is null and (toegang_tot is null or toegang_tot > now()) order by toegang_tot nulls last limit 1`;
  return b ? { mag: true, tot: b.toegang_tot, via: 'eenmalig', bestellingId: b.id, proef: false } : { mag: false, tot: null, via: null, bestellingId: null, proef: false };
}

export function maakWorkerWakker() {
  if (!process.env.WORKER_URL) return Promise.resolve();
  return fetch(`${process.env.WORKER_URL.replace(/\/$/, '')}/wake`, { signal: AbortSignal.timeout(2500) }).then(() => {}, () => {});
}

/** Gratis eerste maand bewaking bij een volledige check. Eén keer per website, en hij stopt vanzelf. */
async function startProefmaand(klantId: string, websiteId: string, bestellingId: string) {
  if (!(await uitbreidingAan())) return;
  await db()`insert into hackwijzer.abonnementen (klant_id, website_id, bestelling_id, product, elke_dagen, loopt_tot, volgende_check_op, proef)
    select ${klantId}, ${websiteId}, ${bestellingId}, 'maand', ${AANBOD.maand.elkeDagen}, now() + interval '1 month', now() + make_interval(days => ${PROEF_CHECK_NA_DAGEN}), true
    where not exists (select 1 from hackwijzer.abonnementen where website_id = ${websiteId}) on conflict do nothing`;
}

/** Zet een volledige check in de wachtrij, of geeft uitleg waarom het niet kan. */
export async function startCheck(klantId: string, websiteId: string): Promise<string | null> {
  const sql = db();
  const [w] = await sql`select hostnaam, bewijs_status from hackwijzer.websites where id = ${websiteId} and klant_id = ${klantId}`;
  if (!w) return 'Deze website staat niet in je account.';
  if (w.bewijs_status !== 'goed') return 'Laat eerst zien dat de website van jou is.';
  const t = await toegangTot(websiteId);
  if (!t.mag) return 'Voor een nieuwe check heb je een bestelling of abonnement nodig.';
  const [{ n }] = await sql`select count(*)::int as n from hackwijzer.scans where website_id = ${websiteId} and aangemaakt_op > now() - interval '1 day'`;
  if (n >= CHECKS_PER_DAG) return `Je hebt vandaag al ${CHECKS_PER_DAG} keer gecontroleerd. Morgen kan het weer.`;
  const rij = await sql`insert into hackwijzer.scans (type, hostnaam, website_id) values ('diep', ${w.hostnaam}, ${websiteId}) on conflict do nothing returning id`;
  if (rij.length && t.bestellingId) {
    const [eerste] = await sql`update hackwijzer.bestellingen set toegang_tot = now() + make_interval(days => ${HERCONTROLE_DAGEN}) where id = ${t.bestellingId} and toegang_tot is null returning id`;
    if (eerste) await startProefmaand(klantId, websiteId, eerste.id).catch((e) => console.error('proefmaand:', (e as Error).message));
  }
  await maakWorkerWakker();
  return null;
}
