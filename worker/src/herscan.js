// Gratis maandelijkse herscan (db/013_herscan.sql). Bezoekers melden zich aan onder hun rapport (web/lib/herscan.ts).
// Alleen de gewone gratis scan, en alleen een mail als het cijfer verandert.
import { geblokkeerd } from './blokkade.js';
import { adresFout, herscanMail, mailAan, stuurMail } from './mail.js';

const PER_RONDE = 10; // websites tegelijk in de wachtrij, zodat hij niet volloopt
const TUSSENTIJD = 15_000;
/** Zoveel mails mogen er vandaag al uit zijn. De rest van de gratis 100 is voor inloglinks en waarschuwingen. */
export const MAIL_RUIMTE = 70;

/** Wat doen we met een afgeronde scan? Een lager cijfer kijken we een dag later eerst na: soms hapert een site even. */
export function oordeel({ was, nu, nakijken }) {
  if (nu === was) return 'gelijk';
  return nu > was && !nakijken ? 'nakijken' : 'mailen';
}

/** Zet websites die aan de beurt zijn in de wachtrij. Eén scan per website, ook als meer mensen hem volgen. */
export async function zetKlaar(sql) {
  const [{ bezig }] = await sql`select exists(select 1 from hackwijzer.herscans h join hackwijzer.scans s on s.id = h.scan_id where s.status in ('wacht', 'bezig')) as bezig`;
  if (bezig) return;
  await sql`with beurt as (
      select h.hostnaam from hackwijzer.herscans h
       where h.status = 'actief' and h.volgende_op <= now() and h.scan_id is null
         and not ${geblokkeerd(sql, sql`h.hostnaam`)}
       group by h.hostnaam order by min(h.volgende_op) limit ${PER_RONDE}),
    nieuw as (insert into hackwijzer.scans (type, hostnaam) select 'herscan', hostnaam from beurt returning id, hostnaam)
    update hackwijzer.herscans h set scan_id = n.id from nieuw n
     where h.hostnaam = n.hostnaam and h.status = 'actief' and h.volgende_op <= now() and h.scan_id is null`;
}

/** Vergelijkt afgeronde scans met het vorige cijfer. Geeft het aantal verstuurde mails. */
export async function verwerk(sql, stuur = stuurMail) {
  const klaar = await sql`select h.*, s.status as scan_status, s.cijfer from hackwijzer.herscans h join hackwijzer.scans s on s.id = h.scan_id
    where h.status = 'actief' and s.status in ('klaar', 'mislukt', 'geannuleerd') order by h.volgende_op limit 100`;
  let mails = 0;
  for (const h of klaar) {
    if (h.scan_status !== 'klaar') {
      // Site onbereikbaar: morgen en overmorgen nog eens, daarna pas weer volgende maand.
      await sql`update hackwijzer.herscans set scan_id = null, mislukt = mislukt + 1,
          volgende_op = now() + case when mislukt % 3 = 2 then interval '1 month' else interval '1 day' end where id = ${h.id}`;
      continue;
    }
    const wat = oordeel({ was: h.laatste_cijfer, nu: h.cijfer, nakijken: h.nakijken });
    if (wat === 'nakijken') {
      await sql`update hackwijzer.herscans set scan_id = null, mislukt = 0, nakijken = true, volgende_op = now() + interval '1 day' where id = ${h.id}`;
      continue;
    }
    if (wat === 'mailen') {
      const [{ n }] = await sql`select coalesce(sum(aantal), 0)::int as n from hackwijzer.verbruik where dienst = 'mail' and dag = (now() at time zone 'UTC')::date`;
      if (n >= MAIL_RUIMTE) continue; // blijft klaarstaan tot morgen
      const m = herscanMail({ hostnaam: h.hostnaam, scanId: h.scan_id, was: h.laatste_cijfer, cijfer: h.cijfer, token: h.token });
      // Eerst mailen, dan pas afvinken. Gaat er daartussen iets mis, dan houdt het kenmerk een dubbele mail tegen.
      try {
        if (!(await stuur({ aan: h.email, ...m, eenmalig: `herscan-${h.id}-${h.scan_id}` }))) return mails;
        mails++;
      } catch (e) {
        if (!adresFout(e)) throw e;
        console.error('herscanmail:', e.message); // dit adres werkt niet; de rest gaat gewoon door
      }
    }
    await sql`update hackwijzer.herscans set scan_id = null, mislukt = 0, nakijken = false, laatste_cijfer = ${h.cijfer}, volgende_op = now() + interval '1 month' where id = ${h.id}`;
  }
  return mails;
}

let tabel = false, bezig = false, volgende = 0;
export async function herscanRonde(sql) {
  if (bezig || Date.now() < volgende || !mailAan()) return;
  bezig = true;
  volgende = Date.now() + TUSSENTIJD;
  try {
    if (!tabel) {
      const [r] = await sql`select to_regclass('hackwijzer.herscans') is not null as er`;
      if (!r.er) return;
      tabel = true;
    }
    await verwerk(sql);
    await zetKlaar(sql);
  } catch (e) {
    volgende = Date.now() + 10 * 60_000; // bijvoorbeeld als Resend eruit ligt
    throw e;
  } finally { bezig = false; }
}

/** Niet bevestigd binnen 7 dagen: adres weg. */
export async function ruimHerscansOp(sql) {
  if (tabel) await sql`delete from hackwijzer.herscans where status = 'wacht' and aangemaakt_op < now() - interval '7 days'`;
}
