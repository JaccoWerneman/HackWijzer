import 'server-only';
import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { PER_DAG } from '@/lib/nieuwe-scan';
import { SITE } from '@/lib/site';
import { werkIncassosBij } from './betaling';
import { bewakingAan, uitbreidingAan } from './klant/bewaking';
import { maakWorkerWakker } from './klant/winkel';

// Storingen bij Hackwijzer zelf: scanner stil, checks mislukken, mails komen niet aan.
// De site doet deze controle en niet de scanner, want een scanner die stilvalt kan geen mail meer sturen.

export const BEHEER_MAIL = process.env.BEHEER_MAIL || SITE.email;
export const STIL_MINUTEN = 20;
const MAX_MAILS_PER_DAG = 10;

// Deze teksten schrijven de worker (worker/src/index.js) en claim_scan() weg als het aan ons ligt.
const EIGEN_FOUT = ['Er ging iets mis tijdens de scan%', 'De scan liep vast%'];

export type Storing = {
  id: string; sleutel: string; titel: string; uitleg: string; begonnen_op: Date; opgelost_op: Date | null;
  gemaild_op: Date | null; herstel_gemaild_op: Date | null;
};
type Gevonden = { sleutel: string; titel: string; uitleg: string };

/** Staan de tabellen uit db/010_storing.sql er al? */
let tabellen = false;
export async function storingAan() {
  if (!tabellen) {
    const [r] = await db()`select to_regclass('hackwijzer.mail_fouten') is not null as er`;
    tabellen = Boolean(r.er);
  }
  return tabellen;
}

const opsomming = (l: string[], max = 5) => l.slice(0, max).join(', ') + (l.length > max ? ` en nog ${l.length - max}` : '');

/** Wat is er op dit moment mis? */
async function zoekStoringen(): Promise<Gevonden[]> {
  const sql = db();
  const [r] = await sql`select
      (select gezien_op < now() - make_interval(mins => ${STIL_MINUTEN}) from hackwijzer.hartslag where naam = 'scanner') as stil,
      (select count(*)::int from hackwijzer.scans where status = 'wacht' and aangemaakt_op < now() - interval '10 minutes') as wachtend,
      (select count(distinct website_id)::int from hackwijzer.abonnementen where status in ('actief', 'opgezegd') and loopt_tot > now()) as bewaakt`;
  const uit: Gevonden[] = [];

  // Zonder abonnementen en zonder wachtende scans mag de gratis dienst slapen. Dan is stilte geen storing.
  if (r.stil && (r.bewaakt || r.wachtend)) {
    uit.push({
      sleutel: 'scanner', titel: 'De scanner is stilgevallen',
      uitleg: `We horen al meer dan ${STIL_MINUTEN} minuten niets van de scanner. Nieuwe scans blijven wachten${r.bewaakt ? ` en ${r.bewaakt === 1 ? 'de bewaakte website wordt' : `${r.bewaakt} bewaakte websites worden`} niet nagekeken` : ''}. Kijk in Render of hackwijzer-worker draait en of de gratis uren van deze maand op zijn.`,
    });
  } else {
    if (r.wachtend) {
      uit.push({
        sleutel: 'wachtrij', titel: 'Scans blijven in de wachtrij staan',
        uitleg: `${r.wachtend === 1 ? 'Er wacht 1 scan' : `Er wachten ${r.wachtend} scans`} al langer dan 10 minuten, terwijl de scanner wel aanstaat. Kijk in Render naar de meldingen van hackwijzer-worker.`,
      });
    }
    if (await bewakingAan()) {
      const achter = await sql`select w.hostnaam from hackwijzer.bewaking b join hackwijzer.websites w on w.id = b.website_id
        where b.volgende_online_op < now() - interval '30 minutes' and w.bewijs_status = 'goed'
          and exists (select 1 from hackwijzer.abonnementen a where a.website_id = w.id and a.status in ('actief', 'opgezegd') and a.loopt_tot > now())
          and not ${geblokkeerdSql(sql, sql`w.hostnaam`)}
        order by w.hostnaam`;
      if (achter.length) {
        uit.push({
          sleutel: 'bewaking', titel: 'De bewaking loopt achter',
          uitleg: `Al meer dan een half uur niet nagekeken: ${opsomming(achter.map((x) => x.hostnaam))}. De scanner zelf staat wel aan. Kijk in Render naar de meldingen van hackwijzer-worker.`,
        });
      }
    }
  }

  // De site is online, maar het hackalarm kan hem al dagen niet lezen. Zonder deze melding merkt niemand dat.
  if (await uitbreidingAan()) {
    const blind = await sql`select w.hostnaam from hackwijzer.bewaking b join hackwijzer.websites w on w.id = b.website_id
      where b.online and w.bewijs_status = 'goed' and not (${r.stil ?? false})
        and exists (select 1 from hackwijzer.abonnementen a where a.website_id = w.id and a.status in ('actief', 'opgezegd') and a.loopt_tot > now()
          and coalesce(b.hack_op, a.aangemaakt_op) < now() - interval '3 days')
        and not ${geblokkeerdSql(sql, sql`w.hostnaam`)}
      order by w.hostnaam`;
    if (blind.length) {
      uit.push({
        sleutel: 'hackalarm', titel: 'Het hackalarm kan een website niet lezen',
        uitleg: `Al meer dan drie dagen niet gelukt bij ${opsomming(blind.map((x) => x.hostnaam))}. De site is wel online. Vaak houdt een firewall onze scanner tegen. Vraag de klant om HackWijzer-scanner door te laten.`,
      });
    }
  }

  // Klanten die betalen maar niet (meer) krijgen waar ze voor betalen. Zij hebben zelf ook een mail gehad.
  const stil = await sql`select w.hostnaam, w.bewijs_status <> 'goed' as bewijs from hackwijzer.abonnementen a join hackwijzer.websites w on w.id = a.website_id
    left join lateral (select status, automatisch from hackwijzer.scans where website_id = w.id and type = 'diep' order by aangemaakt_op desc limit 1) s on true
    where a.status in ('actief', 'opgezegd') and a.loopt_tot > now() and not ${geblokkeerdSql(sql, sql`w.hostnaam`)}
      and ((w.bewijs_status <> 'goed' and w.bewijs_gestopt_op is not null)
        or (w.bewijs_status = 'goed' and w.bewijs_weg_op is null and s.status = 'mislukt' and s.automatisch and a.check_pogingen = 0 and a.check_scan_id is null))
    order by w.hostnaam`;
  const zonderBewijs = stil.filter((x) => x.bewijs), zonderCheck = stil.filter((x) => !x.bewijs);
  if (zonderBewijs.length) {
    uit.push({
      sleutel: 'bewijs', titel: 'De bewaking van een klant staat stil',
      uitleg: `De code waarmee de klant laat zien dat de site van hem of haar is, is al meer dan een week weg bij ${opsomming(zonderBewijs.map((x) => x.hostnaam))}. De klant kreeg twee mails. Neem contact op en help de code terug te zetten.`,
    });
  }
  if (zonderCheck.length) {
    uit.push({
      sleutel: 'klantcheck', titel: 'Een automatische check lukt niet',
      uitleg: `Drie keer geprobeerd bij ${opsomming(zonderCheck.map((x) => x.hostnaam))}. Vaak houdt een firewall onze scanner tegen. Vraag de klant om HackWijzer-scanner door te laten en start de check daarna opnieuw.`,
    });
  }
  const zonderAccount = await sql`select doel from hackwijzer.audit_log where actie = 'bestelling.zonder_account' and tijdstip > now() - interval '7 days' order by tijdstip`;
  if (zonderAccount.length) {
    uit.push({
      sleutel: 'zonder-account', titel: 'Er is betaald, maar het account bestaat niet meer',
      uitleg: `Bestelling ${opsomming(zonderAccount.map((x) => x.doel))}. De klant krijgt nu niets voor het geld. Betaal terug, of neem contact op.`,
    });
  }

  // Een klant die offline is, is geen storing bij ons. Vier verschillende sites tegelijk en geen enkele die lukt wel.
  const mislukt = await sql`select hostnaam, type, fout like any(${EIGEN_FOUT}) as eigen from hackwijzer.scans
    where status = 'mislukt' and coalesce(klaar_op, heartbeat_at, gestart_op) > now() - interval '1 hour'`;
  if (mislukt.length) {
    const [{ gelukt }] = await sql`select count(*)::int as gelukt from hackwijzer.scans where status = 'klaar' and klaar_op > now() - interval '1 hour'`;
    const eigen = mislukt.filter((m) => m.eigen);
    const hosts = (l: typeof mislukt | typeof eigen) => [...new Set(l.map((m) => m.hostnaam as string))];
    const diep = eigen.filter((m) => m.type === 'diep');
    if (diep.length || eigen.length >= 3) {
      uit.push({
        sleutel: 'checks', titel: 'Er mislukken checks',
        uitleg: `In het afgelopen uur ging het mis bij ${opsomming(hosts(diep.length ? diep : eigen))}. ${diep.length ? 'Dit was een volledige check van een klant. ' : ''}Je kunt ze in Beheer opnieuw starten bij Scans.`,
      });
    } else if (!gelukt && hosts(mislukt.filter((m) => m.type !== 'herscan')).length >= 4) {
      uit.push({
        sleutel: 'checks', titel: 'Geen enkele check lukt',
        uitleg: `Het afgelopen uur reageerde geen enkele website op de scanner: ${opsomming(hosts(mislukt))}. Waarschijnlijk heeft de scanner zelf geen verbinding.`,
      });
    }
  }

  // Meteen de reserve voor lib/betaling.ts: opgezegde incasso's die nog lopen, stoppen we hier alsnog.
  try { await werkIncassosBij(); } catch (e) {
    console.error('incasso:', (e as Error).message);
    uit.push({
      sleutel: 'incasso', titel: 'Een incasso bij Mollie lukt niet',
      uitleg: `We konden een maandelijkse incasso niet starten of stoppen. Reden: ${(e as Error).message}. We proberen het elke tien minuten opnieuw. Kijk in Mollie of de sleutel nog werkt en of SEPA-incasso aanstaat.`,
    });
  }

  // Ruim onder de grens, zodat er nog tijd is om te kijken wie het is voordat echte bezoekers worden geweigerd.
  const [druk] = await sql`select count(*)::int as n from hackwijzer.scans where type = 'gratis' and aangemaakt_op > now() - interval '1 day'`;
  if (druk.n >= PER_DAG / 2) {
    uit.push({
      sleutel: 'drukte', titel: 'Er worden ongewoon veel scans gedaan',
      uitleg: `Meer dan ${PER_DAG / 2} gratis scans in 24 uur. Bij ${PER_DAG} weigert de site nieuwe scans. Kijk in Beheer bij Scans of het echte bezoekers zijn of een robot.`,
    });
  }

  const fouten = await sql`select soort, aan, (array_agg(reden order by tijdstip desc))[1] as reden from hackwijzer.mail_fouten
    where tijdstip > now() - case when soort = 'versturen' then interval '1 hour' else interval '1 day' end group by soort, aan order by aan`;
  const weg = fouten.filter((f) => f.soort === 'versturen');
  if (weg.length) {
    uit.push({
      sleutel: 'mail', titel: 'Mails worden niet verstuurd',
      // Zonder adressen: deze regel blijft een jaar staan.
      uitleg: `Het versturen mislukte bij ${weg.length === 1 ? '1 adres' : `${weg.length} adressen`}. Reden: ${weg[0].reden}. Kijk in Resend of de daglimiet is bereikt en of de sleutel nog werkt.`,
    });
  }
  for (const f of fouten) {
    if (f.soort === 'bezorging') {
      uit.push({
        sleutel: `bezorging:${f.aan}`, titel: `Mail aan ${f.aan} kwam niet aan`,
        uitleg: `Reden: ${f.reden}. Deze klant krijgt dus geen waarschuwingen en kan niet inloggen. Neem op een andere manier contact op, of vraag om een ander adres.`,
      });
    }
  }
  return uit;
}

const tijd = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
const isBezorging = (s: Storing) => s.sleutel.startsWith('bezorging:');

function storingMail(l: Storing[]) {
  return maakMail({
    onderwerp: `Storing bij Hackwijzer: ${l.length === 1 ? l[0].titel.toLowerCase() : `${l.length} problemen`}`,
    voorproef: 'Er is iets mis dat klanten kunnen merken.', kop: l.length === 1 ? l[0].titel : 'Er zijn een paar dingen mis',
    blokken: [{ lijst: l.map((s) => ({ kop: s.sleutel === 'database' ? 'Wat je merkt' : l.length === 1 ? `Sinds ${tijd.format(s.begonnen_op)}` : s.titel, tekst: s.uitleg })) },
      ...(l.every((s) => isBezorging(s) || s.sleutel === 'database') ? [] : ['Je krijgt een mail zodra het weer werkt.'])],
    knop: { tekst: 'Open Beheer', url: `${SITE.url}/admin` },
    voet: ['Deze mail gaat alleen naar de beheerder van Hackwijzer.'],
  });
}

function hersteldMail(l: Storing[]) {
  return maakMail({
    onderwerp: `Hackwijzer: ${l.length === 1 ? 'storing voorbij' : `${l.length} storingen voorbij`}`,
    voorproef: 'Je hoeft niets meer te doen.', kop: 'Het werkt weer',
    blokken: [{ lijst: l.map((s) => ({ kop: s.titel, tekst: `Van ${tijd.format(s.begonnen_op)} tot ${tijd.format(s.opgelost_op!)}` })) }],
    knop: { tekst: 'Open Beheer', url: `${SITE.url}/admin` },
    voet: ['Deze mail gaat alleen naar de beheerder van Hackwijzer.'],
  });
}

/**
 * Eén controle. De wekker in de database (db/011_wekker.sql) roept dit elke tien minuten aan via /api/storing.
 * Mag door iedereen worden aangeroepen: vaker dan eens per twee minuten doet hij niets.
 */
export async function controleerStoringen() {
  if (!(await storingAan())) return;
  const sql = db();
  const beurt = await sql`update hackwijzer.hartslag set gezien_op = now() where naam = 'controle' and gezien_op < now() - interval '2 minutes' returning naam`;
  if (!beurt.length) return;

  const nu = await zoekStoringen();
  for (const g of nu) {
    await sql`insert into hackwijzer.storingen (sleutel, titel, uitleg) values (${g.sleutel}, ${g.titel}, ${g.uitleg})
      on conflict (sleutel) where opgelost_op is null do update set titel = excluded.titel, uitleg = excluded.uitleg`;
  }
  await sql`update hackwijzer.storingen set opgelost_op = now() where opgelost_op is null and not (sleutel = any(${nu.map((g) => g.sleutel)}))`;
  // Slaapt de scanner terwijl er werk ligt, dan helpt een duwtje vaak al.
  if (nu.some((g) => g.sleutel === 'scanner' || g.sleutel === 'wachtrij')) await maakWorkerWakker();
  await sql`delete from hackwijzer.mail_fouten where tijdstip < now() - interval '30 days'`;
  await sql`delete from hackwijzer.storingen where opgelost_op < now() - case when sleutel like 'bezorging:%' then interval '30 days' else interval '1 year' end`;

  const [{ n }] = await sql`select (count(distinct gemaild_op) filter (where gemaild_op > now() - interval '1 day')
    + count(distinct herstel_gemaild_op) filter (where herstel_gemaild_op > now() - interval '1 day'))::int as n from hackwijzer.storingen`;
  if (n >= MAX_MAILS_PER_DAG) return;
  const nieuw = await sql<Storing[]>`select * from hackwijzer.storingen where opgelost_op is null and gemaild_op is null order by begonnen_op`;
  if (nieuw.length && (await stuurMail({ aan: BEHEER_MAIL, ...storingMail(nieuw) }))) {
    await sql`update hackwijzer.storingen set gemaild_op = now() where id = any(${nieuw.map((s) => s.id)}::uuid[])`;
  }
  // Ook storingen die voorbij waren voordat de mail weg kon, bijvoorbeeld omdat de mail zelf stuk was.
  const voorbij = await sql<Storing[]>`select * from hackwijzer.storingen where opgelost_op > now() - interval '2 days' and herstel_gemaild_op is null
    and sleutel not like 'bezorging:%' order by begonnen_op`;
  if (voorbij.length && (await stuurMail({ aan: BEHEER_MAIL, ...hersteldMail(voorbij) }))) {
    await sql`update hackwijzer.storingen set herstel_gemaild_op = now() where id = any(${voorbij.map((s) => s.id)}::uuid[])`;
  }
}

/** De database doet het niet. De tekst is altijd gelijk, anders weigert Resend de herhaling. Dan kunnen we niets onthouden; Resend zorgt dat dezelfde mail hooguit één keer per dag gaat. */
export async function meldDatabaseStuk() {
  const nu = new Date();
  await stuurMail({
    aan: BEHEER_MAIL, eenmalig: `storing-database-${nu.toISOString().slice(0, 10)}`,
    ...storingMail([{
      id: '', sleutel: 'database', titel: 'De database is niet bereikbaar', begonnen_op: nu, opgelost_op: null, gemaild_op: null, herstel_gemaild_op: null,
      uitleg: 'De site kan de database niet openen. Scans, inloggen en bewaking werken nu niet. Kijk in Supabase of het project draait.',
    }]),
  });
}
