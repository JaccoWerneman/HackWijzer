// Waarschuwingen voor websites met een lopend abonnement: offline, certificaat, domeinnaam, nieuwe lekken,
// vreemde inhoud (hackalarm.js) en nieuwe domeinnamen die op die van de klant lijken.
// Elke gebeurtenis is één rij in hackwijzer.meldingen; daarna gaat er één keer een mail uit.
import { baseDomain, detectSoftware, tlsProbe, wwwVariant } from './scan.js';
import { leesVersie, vindScripts, vraag, zoekLijkend } from './diep.js';
import { beoordeel, googleOordeel, hoofdnaam, leesSporen } from './hackalarm.js';
import { fetchFollow, requestOnce } from './http.js';
import { jsLekken, lekId, wpCoreLekken, wpLekken } from './lekken.js';
import { mailAan, stuurMail, herstelMail, proefEindeMail, waarschuwingMail } from './mail.js';
import { domeinStand } from './rdap.js';
import { resolvePublic, UserError } from './safety.js';
import { reserveerGoogle } from './verbruik.js';

export const POGINGEN = 3; // pas na drie mislukte pogingen (ongeveer vijf minuten) heet een site offline
const MAX_OFFLINE_MAILS = 3; // per website per dag, voor sites die steeds aan- en uitvallen
const DAG = 86400e3;

/* ---------- Metingen ---------- */

/** Een blokkade van een firewall (403, 429, Cloudflare-controle) telt als online: de site doet het. */
export function oordeelOnline(status, headers = {}) {
  return status < 500 || Boolean(headers['cf-mitigated']);
}

export async function isOnline(host) {
  let fout;
  for (const p of ['https', 'http']) {
    try {
      const r = await requestOnce(`${p}://${host}/`, { timeout: 12000, maxBody: 2000 });
      return oordeelOnline(r.status, r.headers) ? { online: true } : { online: false, reden: `De server geeft een foutmelding (${r.status}).` };
    } catch (e) { fout ??= e; }
  }
  return { online: false, reden: fout instanceof UserError ? 'Het webadres wijst nergens meer naartoe.' : 'De server reageert niet.' };
}

/** Ligt het aan ons? Zonder eigen internet geven we niemand een melding. */
async function eigenNetGoed() {
  const pogingen = ['https://www.cloudflare.com/cdn-cgi/trace', 'https://api.wordpress.org/core/version-check/1.7/'].map((u) =>
    fetch(u, { signal: AbortSignal.timeout(6000) }).then((r) => { if (!r.ok) throw new Error(); }));
  return Promise.any(pogingen).then(() => true, () => false);
}

async function certificaat(host) {
  const r = await tlsProbe(host, await resolvePublic(host));
  if (!r.ok || !r.cert?.valid_to) return null;
  return { van: new Date(r.cert.valid_from), tot: new Date(r.cert.valid_to) };
}

/**
 * Bij hoeveel dagen waarschuwen we? 10, 3 en 0. Certificaten verlengen zichzelf meestal als een derde
 * van de looptijd over is, dus op 10 dagen is er bijna altijd iets mis. Kort geldige certificaten
 * (een week) horen al laat te verlengen en melden we pas in het laatste kwart.
 */
export function certGrens({ van, tot }, nu = Date.now()) {
  const over = (tot - nu) / DAG, looptijd = (tot - van) / DAG;
  if (over <= 0) return 0;
  if (over > looptijd / 4) return null;
  return over <= 3 ? 3 : over <= 10 ? 10 : null;
}

export function domeinGrens(tot, nu = Date.now()) {
  const over = (new Date(tot) - nu) / DAG;
  return over <= 0 ? 0 : over <= 3 ? 3 : over <= 14 ? 14 : null;
}

async function pagina(host, pad, maxBody) {
  const r = await fetchFollow(`https://${host}${pad}`, { timeout: 8000, maxBody });
  const eind = new URL(r.final.url);
  return r.final.status === 200 && [host, wwwVariant(host)].includes(eind.hostname) ? r.final : null;
}

/** Welke versie draait er nu? De klant kan sinds de laatste check al hebben bijgewerkt. null = niet te zien. */
async function versieNu(host, o) {
  try {
    if (o.soort === 'plugin' || o.soort === 'theme') {
      const r = await pagina(host, `/wp-content/${o.soort}s/${o.slug}/${o.soort === 'plugin' ? 'readme.txt' : 'style.css'}`, 300000);
      return r && leesVersie(o.soort, r.body);
    }
    const r = await pagina(host, '/', 1_500_000);
    if (!r) return null;
    if (o.soort === 'core') return (await detectSoftware(r.headers, r.body)).found.find((f) => f.naam === 'WordPress')?.versie || null;
    return vindScripts(r.body, r.url).libs.find((l) => l.naam === o.slug)?.versie || null;
  } catch { return null; }
}

function zoekLekken(o, versie) {
  return o.soort === 'core' ? wpCoreLekken(versie) : o.soort === 'script' ? jsLekken(o.slug, versie) : wpLekken(o.soort, o.slug, versie);
}

async function lijkend(domein) {
  return zoekLijkend(domein, { eigenIp: await vraag('A', domein) });
}
const even = () => new Promise((r) => setTimeout(r, 5000));

export const METEN = { isOnline, eigenNetGoed, certificaat, domeinStand, versieNu, zoekLekken, leesSporen, googleOordeel, lijkend, even };

/** Alles met een zichtbare versie uit de laatste volledige check. */
export function onderdelenUit(meta) {
  const wp = meta.software?.find((s) => s.naam === 'WordPress' && s.versie);
  return [
    ...(wp ? [{ soort: 'core', slug: 'wordpress', naam: 'WordPress', versie: wp.versie }] : []),
    ...(meta.onderdelen || []),
    ...(meta.scripts_versies || []).map((l) => ({ soort: 'script', slug: l.naam, naam: l.naam, versie: l.versie })),
  ];
}

/* ---------- Meldingen vastleggen ---------- */

// Bestaat de melding al en is hij nog open, dan gebeurt er niets. Was hij opgelost, dan begint hij opnieuw
// (eventueel pas na een aantal dagen rust, voor dingen die aan en uit gaan).
async function meld(sql, websiteId, soort, sleutel, titel, detail = {}, rustDagen = 0) {
  await sql`insert into hackwijzer.meldingen as m (website_id, soort, sleutel, titel, detail)
    values (${websiteId}, ${soort}, ${sleutel}, ${titel}, ${sql.json(detail)})
    on conflict (website_id, sleutel) do update set titel = excluded.titel, detail = excluded.detail,
      aangemaakt_op = now(), opgelost_op = null, gemaild_op = null, herstel_gemaild_op = null
    where m.opgelost_op <= now() - make_interval(days => ${rustDagen})`;
}

async function losOp(sql, websiteId, soort, behalve = null) {
  await sql`update hackwijzer.meldingen set opgelost_op = now()
    where website_id = ${websiteId} and soort = ${soort} and opgelost_op is null and sleutel is distinct from ${behalve}`;
}

const teDoen = (sql, kolom, max) => bewaakt(sql, sql`b.${sql(kolom)} <= now()`, sql`b.${sql(kolom)}`, max);
const bewaakt = (sql, wanneer, volgorde, max) => sql`select b.*, w.hostnaam from hackwijzer.bewaking b
  join hackwijzer.websites w on w.id = b.website_id
  where ${wanneer} and w.bewijs_status = 'goed'
    and exists (select 1 from hackwijzer.abonnementen a where a.website_id = w.id and a.status in ('actief', 'opgezegd') and a.loopt_tot > now())
    and not exists (select 1 from hackwijzer.blocklist x where x.hostnaam in (w.hostnaam, regexp_replace(w.hostnaam, '^www\\.', '')))
  order by ${volgorde} limit ${max}`;

/* ---------- Online ---------- */

export async function controleerOnline(sql, meten = METEN) {
  const sites = await teDoen(sql, 'volgende_online_op', 25);
  if (!sites.length) return;
  const uit = await Promise.all(sites.map((s) => meten.isOnline(s.hostnaam)));
  if (uit.some((u) => !u.online) && !(await meten.eigenNetGoed())) {
    await sql`update hackwijzer.bewaking set volgende_online_op = now() + interval '2 minutes' where website_id in ${sql(sites.map((s) => s.website_id))}`;
    return;
  }
  for (const [i, s] of sites.entries()) {
    if (uit[i].online) {
      await sql`update hackwijzer.bewaking set online = true, fouten = 0, stuk_sinds = null, online_gezien_op = now(),
        volgende_online_op = now() + interval '10 minutes' where website_id = ${s.website_id}`;
      await losOp(sql, s.website_id, 'offline');
      continue;
    }
    const [b] = await sql`update hackwijzer.bewaking set fouten = fouten + 1, stuk_sinds = coalesce(stuk_sinds, now()),
        online = case when fouten + 1 >= ${POGINGEN} then false else online end,
        volgende_online_op = now() + case when fouten + 1 >= ${POGINGEN} then interval '10 minutes' else interval '2 minutes' end
      where website_id = ${s.website_id} returning fouten, stuk_sinds`;
    if (b?.fouten >= POGINGEN) await meld(sql, s.website_id, 'offline', `offline:${b.stuk_sinds.toISOString()}`, 'Je website is niet bereikbaar', { reden: uit[i].reden, sinds: b.stuk_sinds });
  }
}

/* ---------- Certificaat, domeinnaam en lekken: twee keer per dag ---------- */

async function dagCertificaat(sql, s, meten) {
  const c = await meten.certificaat(s.hostnaam).catch(() => null);
  if (!c) return;
  await sql`update hackwijzer.bewaking set cert_tot = ${c.tot} where website_id = ${s.website_id}`;
  const grens = certGrens(c);
  const sleutel = grens === null ? null : `certificaat:${c.tot.toISOString().slice(0, 10)}:${grens}`;
  await losOp(sql, s.website_id, 'certificaat', sleutel);
  if (sleutel) await meld(sql, s.website_id, 'certificaat', sleutel, grens === 0 ? 'Je certificaat is verlopen' : 'Je certificaat verloopt bijna', { tot: c.tot });
}

async function dagDomein(sql, s, meten) {
  const d = await meten.domeinStand(s.hostnaam);
  if (!d) return;
  await sql`update hackwijzer.bewaking set domein_status = ${d.status}, domein_tot = ${d.tot} where website_id = ${s.website_id}`;
  const grens = d.tot ? domeinGrens(d.tot) : null;
  const sleutel = d.status === 'opgezegd' ? 'domein:opgezegd' : grens === null ? null : `domein:${d.tot.slice(0, 10)}:${grens}`;
  await losOp(sql, s.website_id, 'domein', sleutel);
  if (sleutel) await meld(sql, s.website_id, 'domein', sleutel, d.status === 'opgezegd' ? 'Je domeinnaam is opgezegd' : grens === 0 ? 'Je domeinnaam is verlopen' : 'Je domeinnaam verloopt bijna', { tot: d.tot });
}

async function dagLekken(sql, s, meten) {
  const [scan] = await sql`select resultaat->'meta' as meta, klaar_op from hackwijzer.scans
    where website_id = ${s.website_id} and type = 'diep' and status = 'klaar' order by klaar_op desc limit 1`;
  // Zonder lijst van de laatste check weten we niet wat de klant al weet. Dan wachten we op de volgende.
  if (!Array.isArray(scan?.meta?.lek_ids)) return;
  const bekend = new Set(scan.meta.lek_ids);
  const open = await sql`select id, sleutel, detail, aangemaakt_op from hackwijzer.meldingen where website_id = ${s.website_id} and soort = 'lek' and opgelost_op is null`;
  const delen = onderdelenUit(scan.meta);
  let compleet = true;

  for (const o of delen.filter((x) => x.versie)) {
    const openHier = open.filter((m) => m.detail.soort === o.soort && m.detail.slug === o.slug);
    let versie = o.versie;
    let lekken = await meten.zoekLekken(o, versie);
    if (lekken === null) { compleet = false; continue; }
    const nieuw = (l) => l.filter((x) => !bekend.has(lekId(o, x)));
    if (!openHier.length && !nieuw(lekken).length) continue;
    // Voor we iemand laten schrikken, kijken we of de site inmiddels is bijgewerkt.
    const nu = await meten.versieNu(s.hostnaam, o);
    if (nu && nu !== versie) {
      versie = nu;
      lekken = await meten.zoekLekken(o, versie);
      if (lekken === null) { compleet = false; continue; }
    }
    const ids = new Set(lekken.map((l) => `lek:${lekId(o, l)}`));
    for (const m of openHier) if (!ids.has(m.sleutel)) await sql`update hackwijzer.meldingen set opgelost_op = now() where id = ${m.id}`;
    for (const l of nieuw(lekken)) {
      await meld(sql, s.website_id, 'lek', `lek:${lekId(o, l)}`, `Nieuw lek in ${o.naam || o.slug}`, { soort: o.soort, slug: o.slug, naam: o.naam || o.slug, versie, lek: l });
    }
  }
  // Een plugin of thema dat bij een latere check is verdwenen, is geen probleem meer.
  for (const m of open) {
    if (['plugin', 'theme'].includes(m.detail.soort) && scan.klaar_op > m.aangemaakt_op && !delen.some((o) => o.soort === m.detail.soort && o.slug === m.detail.slug)) {
      await sql`update hackwijzer.meldingen set opgelost_op = now() where id = ${m.id}`;
    }
  }
  if (compleet) await sql`update hackwijzer.bewaking set lekken_op = now() where website_id = ${s.website_id}`;
}

/* ---------- Hackalarm en nepsites ---------- */

/** Sluit open meldingen die er niet meer zijn. */
async function ruimOp(sql, websiteId, soort, nog) {
  const open = await sql`select id, sleutel from hackwijzer.meldingen where website_id = ${websiteId} and soort = ${soort} and opgelost_op is null`;
  for (const m of open) if (!nog(m.sleutel)) await sql`update hackwijzer.meldingen set opgelost_op = now() where id = ${m.id}`;
}

async function dagHack(sql, s, meten) {
  if (!s.goedgekeurd) return; // db/008_uitbreiding.sql is nog niet gedraaid
  let nu = await meten.leesSporen(s.hostnaam);
  if (!nu) return;
  let basis = s.basis;
  if (!basis) {
    // De volledige check las meer pagina's dan alleen de voorpagina, dus zijn lijst is het beste begin.
    const [scan] = await sql`select resultaat->'meta'->'vingerafdruk'->'scripts' as scripts from hackwijzer.scans
      where website_id = ${s.website_id} and type = 'diep' and status = 'klaar' order by klaar_op desc limit 1`;
    basis = { eind: nu.eind, scripts: [...new Set([...nu.scripts, ...(scan?.scripts || []).map(hoofdnaam)])], woorden: {}, japans: nu.japans, verstopt: nu.verstopt };
    await sql`update hackwijzer.bewaking set basis = ${sql.json(basis)} where website_id = ${s.website_id}`;
  }
  let vreemd = beoordeel(s.hostnaam, basis, nu);
  if (vreemd.length) {
    // Eerst nog eens kijken: een halve pagina of een tijdelijke doorverwijzing is geen hack.
    await meten.even();
    nu = await meten.leesSporen(s.hostnaam);
    if (!nu) return;
    const weer = new Set(beoordeel(s.hostnaam, basis, nu).map((v) => v.sleutel));
    vreemd = vreemd.filter((v) => weer.has(v.sleutel));
  }
  const sleutels = new Set(vreemd.map((v) => v.sleutel));
  await ruimOp(sql, s.website_id, 'gehackt', (k) => k === 'google' || sleutels.has(k));
  for (const v of vreemd) if (!s.goedgekeurd.includes(v.sleutel)) await meld(sql, s.website_id, 'gehackt', v.sleutel, v.titel, v.detail);
  await sql`update hackwijzer.bewaking set hack_op = now() where website_id = ${s.website_id}`;
}

async function dagNepsite(sql, s, meten) {
  const domein = baseDomain(s.hostnaam);
  if (!s.goedgekeurd || domein.split('.').length !== 2) return;
  if (s.nepsite_op && Date.now() - s.nepsite_op < 20 * 3600e3) return; // één keer per dag is genoeg
  const { gevonden, onzeker, bekeken } = await meten.lijkend(domein);
  // Een naam die we voor het eerst bekijken, is nooit nieuws: we weten niet hoelang hij al bestaat.
  const was = { bekeken: new Set(s.lijkend?.bekeken), bestond: new Set(s.lijkend?.bestond) };
  for (const n of bekeken) {
    if (was.bekeken.has(n) || onzeker.includes(n)) continue;
    was.bekeken.add(n);
    if (gevonden.some((x) => x.naam === n)) was.bestond.add(n);
  }
  const er = new Set([...gevonden.map((x) => x.naam), ...onzeker]);
  await ruimOp(sql, s.website_id, 'nepsite', (k) => er.has(k.slice('nepsite:'.length)));
  for (const x of gevonden) {
    const sleutel = `nepsite:${x.naam}`;
    if (!was.bekeken.has(x.naam) || was.bestond.has(x.naam) || s.goedgekeurd.includes(sleutel)) continue;
    await meld(sql, s.website_id, 'nepsite', sleutel, `Nieuwe domeinnaam die op de jouwe lijkt: ${x.naam}`, { naam: x.naam, mail: x.mail }, 7);
  }
  await sql`update hackwijzer.bewaking set nepsite_op = now(), lijkend = ${sql.json({ bekeken: [...was.bekeken], bestond: [...was.bestond] })} where website_id = ${s.website_id}`;
}

export async function controleerDag(sql, meten = METEN) {
  for (const s of await teDoen(sql, 'volgende_dag_op', 5)) {
    // Eerst de volgende beurt vastleggen: een site die iets laat vastlopen, houdt de rest dan niet op.
    await sql`update hackwijzer.bewaking set volgende_dag_op = now() + interval '12 hours' where website_id = ${s.website_id}`;
    for (const stap of [dagCertificaat, dagDomein, dagLekken, dagHack, dagNepsite]) await stap(sql, s, meten).catch((e) => console.error(`bewaking ${stap.name}:`, e.message));
  }
}

/* ---------- Mail ---------- */

const perGroep = (rijen, sleutel) => [...Map.groupBy(rijen, sleutel).values()];

export async function verstuurMeldingen(sql, stuur = stuurMail, aan = mailAan()) {
  if (!aan) return;
  // Hooguit twee dagen oud: na een storing in de mail sturen we geen oud nieuws.
  const wachtend = await sql`select m.*, w.hostnaam, w.klant_id, k.email from hackwijzer.meldingen m
    join hackwijzer.websites w on w.id = m.website_id join hackwijzer.klanten k on k.id = w.klant_id
    left join hackwijzer.klant_instellingen i on i.klant_id = k.id
    where m.gemaild_op is null and m.opgelost_op is null and m.aangemaakt_op > now() - interval '2 days' and coalesce(i.waarschuwingen, true)
      and (m.soort <> 'offline' or (select count(*) from hackwijzer.meldingen x where x.website_id = m.website_id and x.soort = 'offline' and x.gemaild_op > now() - interval '1 day') < ${MAX_OFFLINE_MAILS})
    order by w.hostnaam, m.aangemaakt_op`;
  const hersteld = await sql`select m.*, w.hostnaam, w.klant_id, k.email from hackwijzer.meldingen m
    join hackwijzer.websites w on w.id = m.website_id join hackwijzer.klanten k on k.id = w.klant_id
    where m.soort = 'offline' and m.gemaild_op is not null and m.herstel_gemaild_op is null and m.opgelost_op > now() - interval '1 day' order by w.hostnaam`;

  for (const [rijen, kolom, maak] of [
    ...perGroep(wachtend, (m) => `${m.klant_id}/${m.soort}`).map((g) => [g, 'gemaild_op', waarschuwingMail]),
    ...perGroep(hersteld, (m) => m.klant_id).map((g) => [g, 'herstel_gemaild_op', herstelMail]),
  ]) {
    const ids = rijen.map((m) => m.id);
    // Eerst afvinken en bij een fout terugdraaien: liever één keer laat dan twee keer dezelfde mail.
    const geclaimd = await sql`update hackwijzer.meldingen set ${sql(kolom)} = now() where id in ${sql(ids)} and ${sql(kolom)} is null returning id`;
    if (geclaimd.length !== ids.length) continue;
    try { await stuur({ aan: rijen[0].email, ...maak(rijen) }); } catch (e) {
      console.error('waarschuwing:', e.message);
      await sql`update hackwijzer.meldingen set ${sql(kolom)} = null where id in ${sql(ids)}`;
      return; // mail hapert; volgende ronde opnieuw
    }
  }
}

/** Vijf dagen voor het einde van de gratis eerste maand: één mail, zodat niemand denkt dat de bewaking doorloopt. */
export async function meldProefEinde(sql, stuur = stuurMail, aan = mailAan()) {
  if (!aan) return;
  const rijen = await sql`update hackwijzer.abonnementen a set einde_gemaild_op = now()
    from hackwijzer.websites w, hackwijzer.klanten k
    where w.id = a.website_id and k.id = a.klant_id and a.proef and a.status = 'actief' and a.einde_gemaild_op is null
      and a.loopt_tot > now() and a.loopt_tot < now() + interval '5 days'
    returning a.id, a.loopt_tot, a.website_id, w.hostnaam, k.email`;
  for (const r of rijen) {
    try { await stuur({ aan: r.email, ...proefEindeMail(r) }); } catch (e) {
      console.error('einde proefmaand:', e.message);
      await sql`update hackwijzer.abonnementen set einde_gemaild_op = null where id = ${r.id}`;
    }
  }
}

/* ---------- Google (Web Risk) ---------- */

// Harde rem: dit mag nooit geld kosten. De eerste 100.000 opvragingen per maand zijn gratis. Met minstens
// 65 seconden tussen twee opvragingen komen we nooit boven ca. 41.000. Bij Google staat de limiet op 1 per minuut.
// Daarbovenop telt verbruik.js mee in de database en stopt hij bij 40.000 per maand.
export const GOOGLE_TUSSENTIJD = 65_000;
const GOOGLE_PAUZE = 15 * 60_000; // na een weigering
let googleVanaf = 0;

/** Hooguit één website per keer, elke website twee keer per dag. */
export async function controleerGoogle(sql, meten = METEN, nu = Date.now()) {
  if (nu < googleVanaf) return;
  // Willekeurige volgorde: een naam die Google niet accepteert, houdt de rest dan niet op.
  const [s] = await bewaakt(sql, sql`(b.google_op is null or b.google_op < now() - interval '12 hours')`, sql`random()`, 1);
  if (!s) return;
  googleVanaf = nu + GOOGLE_TUSSENTIJD; // vóór de opvraging, zodat ook een mislukte meetelt
  if (!(await reserveerGoogle(sql))) { googleVanaf = nu + 3600e3; return; } // maandgrens bereikt: pauze tot de volgende maand
  const g = await meten.googleOordeel(s.hostnaam);
  if (!g) { googleVanaf = nu + GOOGLE_PAUZE; return; }
  await sql`update hackwijzer.bewaking set google_op = now() where website_id = ${s.website_id}`;
  if (g.soorten.length) await meld(sql, s.website_id, 'gehackt', 'google', 'Google ziet je site mogelijk als gevaarlijk', { wat: 'google', soorten: g.soorten });
  else await ruimOp(sql, s.website_id, 'gehackt', (k) => k !== 'google');
}

/* ---------- Eén ronde ---------- */

let tabellen = false, uitbreiding = false;
/** Geeft terug hoeveel websites er bewaakt worden. */
export async function bewakingsronde(sql) {
  if (!tabellen) {
    const [r] = await sql`select to_regclass('hackwijzer.klant_instellingen') is not null as er`;
    if (!r.er) return 0; // db/007_bewaking.sql is nog niet gedraaid
    tabellen = true;
  }
  await sql`insert into hackwijzer.bewaking (website_id) select website_id from hackwijzer.abonnementen
    where status in ('actief', 'opgezegd') and loopt_tot > now() on conflict do nothing`;
  await controleerOnline(sql);
  await controleerDag(sql);
  if (uitbreiding && process.env.WEBRISK_KEY) await controleerGoogle(sql).catch((e) => console.error('google:', e.message));
  await verstuurMeldingen(sql);
  if (!uitbreiding) {
    const [r] = await sql`select 1 from information_schema.columns where table_schema = 'hackwijzer' and table_name = 'abonnementen' and column_name = 'einde_gemaild_op'`;
    uitbreiding = Boolean(r); // anders is db/008_uitbreiding.sql nog niet gedraaid
  }
  if (uitbreiding) await meldProefEinde(sql);
  const [{ n }] = await sql`select count(distinct website_id)::int as n from hackwijzer.abonnementen where status in ('actief', 'opgezegd') and loopt_tot > now()`;
  return n;
}
