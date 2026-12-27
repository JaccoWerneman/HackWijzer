// Werk voor klanten met een account: bewijs van eigendom nalopen en de automatische checks plannen.
import { adresFout, bewijsMail, checkMisluktMail, stuurMail, mailAan } from './mail.js';

/** Zo lang bewaken we door als het bewijs ineens weg is, bijvoorbeeld na een nieuw thema of een verhuizing. */
export const UITSTEL_DAGEN = 7;
const WACHT = ['1 hour', '1 day']; // daarna pas weer op de gewone dag
export const BEWIJS_WEG = 'Het bewijs dat deze website van jou is, staat er niet meer. Zet de code terug en probeer het opnieuw.';

const loopt = (sql, website) => sql`exists (select 1 from hackwijzer.abonnementen a
  where a.website_id = ${website} and a.status in ('actief', 'opgezegd') and a.loopt_tot > now())`;

/* ---------- Bewijs ---------- */

export async function bewijsGoed(sql, id, methode) {
  await sql`update hackwijzer.websites set bewijs_status = 'goed', bewijs_methode = ${methode}, bewijs_melding = null,
    bewezen_op = coalesce(bewezen_op, now()), bewijs_weg_op = null, bewijs_gestopt_op = null where id = ${id}`;
}

/**
 * Het bewijs is er niet (meer). Loopt er een abonnement en was het bewijs tot nu toe goed (bewijs_weg_op is gevuld),
 * dan bewaken we nog een week door. Daarna, of zonder abonnement, stopt het meteen.
 */
export async function bewijsWeg(sql, id, melding) {
  await sql`update hackwijzer.websites w set bewijs_melding = ${melding},
      bewijs_status = case when u.uitstel then 'goed' else 'mislukt' end,
      bewijs_weg_op = case when u.uitstel then w.bewijs_weg_op end,
      bewijs_gestopt_op = case when not u.uitstel and u.loopt and w.bewijs_weg_op is not null then now() else w.bewijs_gestopt_op end
    from (select x.id, ${loopt(sql, sql`x.id`)} as loopt,
        ${loopt(sql, sql`x.id`)} and coalesce(x.bewijs_weg_op > now() - make_interval(days => ${UITSTEL_DAGEN}), false) as uitstel
      from hackwijzer.websites x where x.id = ${id}) u
    where w.id = u.id`;
}

/** Vlak voor een volledige check: was het bewijs goed, dan begint nu het uitstel te lopen. */
export async function bewijsWegBijCheck(sql, id, melding) {
  await sql`update hackwijzer.websites set bewijs_weg_op = coalesce(bewijs_weg_op, now()) where id = ${id} and bewijs_status = 'goed'`;
  await bewijsWeg(sql, id, melding);
}

/** Klanten die op "Controleer" klikten. De site zet bewijs_weg_op alvast, als het bewijs tot dan toe goed was. */
export async function loopBewijzenNa(sql, controleer) {
  for (const w of await sql`select id, hostnaam, bewijs_code from hackwijzer.websites where bewijs_status = 'controleren' limit 5`) {
    const b = await controleer(w);
    const [nog] = await sql`select 1 from hackwijzer.websites where id = ${w.id} and bewijs_status = 'controleren'`;
    if (!nog) continue;
    if (b.ok) await bewijsGoed(sql, w.id, b.methode);
    else if (b.onzeker) {
      // We konden niet kijken. Was het bewijs goed, dan blijft dat zo, en het uitstel begint niet door deze klik.
      await sql`update hackwijzer.websites set bewijs_status = case when bewijs_weg_op is null then 'mislukt' else 'goed' end, bewijs_melding = ${b.melding},
        bewijs_weg_op = case when bewijs_gemaild_op >= bewijs_weg_op then bewijs_weg_op end where id = ${w.id}`;
    } else {
      await sql`update hackwijzer.websites set bewijs_methode = null where id = ${w.id}`;
      await bewijsWeg(sql, w.id, b.melding);
    }
  }
}

/** Eén mail als het bewijs weg is en één als de bewaking daardoor stopt. */
export async function mailBewijs(sql, stuur = stuurMail, aan = mailAan()) {
  if (!aan) return;
  const rijen = await sql`select w.id, w.hostnaam, w.bewijs_gemaild_op, w.bewijs_gestopt_op is not null as gestopt,
      w.bewijs_weg_op + make_interval(days => ${UITSTEL_DAGEN}) as stopt_op, k.email
    from hackwijzer.websites w join hackwijzer.klanten k on k.id = w.klant_id
    where w.bewijs_status in ('goed', 'mislukt') and coalesce(w.bewijs_gestopt_op, w.bewijs_weg_op) > coalesce(w.bewijs_gemaild_op, '-infinity')
      and ${loopt(sql, sql`w.id`)}`;
  for (const w of rijen) {
    await sql`update hackwijzer.websites set bewijs_gemaild_op = now() where id = ${w.id}`;
    try { await stuur({ aan: w.email, ...bewijsMail(w) }); } catch (e) {
      console.error('bewijsmail:', e.message);
      if (adresFout(e)) continue; // dit adres werkt niet; Beheer krijgt een melding
      await sql`update hackwijzer.websites set bewijs_gemaild_op = ${w.bewijs_gemaild_op} where id = ${w.id}`;
      return;
    }
  }
}

/* ---------- Automatische checks ---------- */

/** Zet websites die aan de beurt zijn in de wachtrij. */
export async function planChecks(sql) {
  const beurt = await sql`select a.id, a.website_id, w.hostnaam from hackwijzer.abonnementen a join hackwijzer.websites w on w.id = a.website_id
    where w.bewijs_status = 'goed' and a.status in ('actief', 'opgezegd') and a.loopt_tot > now() and a.volgende_check_op <= now() and a.check_scan_id is null`;
  for (const a of beurt) {
    await sql.begin(async (tx) => {
      const [s] = await tx`insert into hackwijzer.scans (type, hostnaam, website_id, automatisch) values ('diep', ${a.hostnaam}, ${a.website_id}, true)
        on conflict do nothing returning id`;
      await tx`update hackwijzer.abonnementen set volgende_check_op = now() + make_interval(days => elke_dagen), check_scan_id = ${s?.id ?? null} where id = ${a.id}`;
    });
  }
}

/** Kijkt hoe de automatische checks afliepen. Mislukt: na een uur opnieuw, dan na een dag, en daarna een mail. */
export async function verwerkChecks(sql, stuur = stuurMail) {
  const klaar = await sql`select a.id, a.website_id, a.check_pogingen, s.status, w.hostnaam, w.bewijs_status, w.bewijs_weg_op, k.email, k.meldingen
    from hackwijzer.abonnementen a join hackwijzer.scans s on s.id = a.check_scan_id
    join hackwijzer.websites w on w.id = a.website_id join hackwijzer.klanten k on k.id = a.klant_id
    where s.status in ('klaar', 'mislukt', 'geannuleerd')`;
  for (const a of klaar) {
    if (a.status !== 'mislukt') {
      await sql`update hackwijzer.abonnementen set check_scan_id = null, check_pogingen = 0 where id = ${a.id}`;
      continue;
    }
    // Lag het aan het bewijs, dan kijken we elke dag. Daarover krijgt de klant al een andere mail.
    if (a.bewijs_weg_op || a.bewijs_status !== 'goed') {
      await sql`update hackwijzer.abonnementen set check_scan_id = null, volgende_check_op = now() + interval '1 day' where id = ${a.id}`;
      continue;
    }
    const wacht = WACHT[a.check_pogingen];
    await sql`update hackwijzer.abonnementen set check_scan_id = null, check_pogingen = ${wacht ? a.check_pogingen + 1 : 0},
      volgende_check_op = now() + ${wacht ? sql`${wacht}::interval` : sql`make_interval(days => elke_dagen)`} where id = ${a.id}`;
    if (!wacht && a.meldingen) await stuur({ aan: a.email, ...checkMisluktMail(a) }).catch((e) => console.error('mail:', e.message));
  }
}

/**
 * De eerste check die lukt. Mislukte het eerder, dan schuiven de dertig dagen en de gratis maand mee,
 * zodat de klant geen dagen kwijt is aan pogingen die niets opleverden.
 */
export async function schuifNaEersteCheck(sql, scan) {
  const [e] = await sql`select now() - min(aangemaakt_op) as duur, bool_or(status = 'klaar' and id <> ${scan.id}) as gelukt
    from hackwijzer.scans where website_id = ${scan.website_id} and type = 'diep'`;
  if (e.gelukt !== false) return;
  const eerste = sql`(select min(aangemaakt_op) from hackwijzer.scans where website_id = ${scan.website_id} and type = 'diep')`;
  await sql.begin(async (tx) => {
    await tx`update hackwijzer.bestellingen set toegang_tot = toegang_tot + (now() - ${eerste})
      where website_id = ${scan.website_id} and product = 'eenmalig' and status = 'betaald' and toegang_tot is not null`;
    await tx`update hackwijzer.abonnementen set loopt_tot = loopt_tot + (now() - ${eerste}), volgende_check_op = volgende_check_op + (now() - ${eerste})
      where website_id = ${scan.website_id} and proef and status = 'actief'`;
  });
}
