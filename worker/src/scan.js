// De gratis passieve scan: alleen wat elke browser ook ziet, hooguit ~15 verzoeken.
import tls from 'node:tls';
import { Resolver } from 'node:dns/promises';
import { beoordeelKeten, verlooptBijna } from './certificaat.js';
import { CATALOG, GROUPS } from './catalog.js';
import { tags } from './html.js';
import { fetchFollow, USER_AGENT } from './http.js';
import { voorproef } from './onderdelen.js';
import { baseDomain, hoofddomein, resolvePublic, pinnedLookup, UserError } from './safety.js';
import { grade } from './grade.js';

export { baseDomain };

export const resolver = new Resolver({ timeout: 4000, tries: 2 });
resolver.setServers(process.env.SCANNER_DNS?.split(',') || ['1.1.1.1', '8.8.8.8']); // SCANNER_DNS alleen voor tests

const dev = () => process.env.SCANNER_DEV_SKIP_DNS === '1';

export function tlsProbe(host, addrs, opts = {}) {
  return new Promise((klaar) => {
    let klok;
    const resolve = (uit) => { clearTimeout(klok); klaar(uit); };
    const sock = tls.connect({
      host, port: 443, servername: host,
      lookup: dev() ? undefined : pinnedLookup(addrs),
      rejectUnauthorized: false,
      timeout: 8000,
      ...opts,
    }, () => {
      const cert = sock.getPeerCertificate();
      const out = { ok: true, protocol: sock.getProtocol(), authorized: sock.authorized, authError: sock.authorizationError ? String(sock.authorizationError) : null, cert };
      sock.end();
      resolve(out);
    });
    klok = setTimeout(() => { sock.destroy(); resolve({ ok: false, error: 'timeout' }); }, 16000);
    sock.on('timeout', () => { sock.destroy(); resolve({ ok: false, error: 'timeout' }); });
    sock.on('error', (e) => resolve({ ok: false, error: e.code || e.message }));
  });
}

/** Eén hapering is geen oordeel: we proberen het tot drie keer. Bij stilte (timeout) maar twee keer, want dat duurt lang. */
export async function tlsZeker(host, addrs, { probe = tlsProbe, wacht = 700 } = {}) {
  let r;
  for (let i = 0; i < 3; i++) {
    if (i) await new Promise((klaar) => setTimeout(klaar, wacht * i));
    r = await probe(host, addrs);
    if (r.ok || (i && r.error === 'timeout')) break;
  }
  return r;
}

// Geeft [] als er echt geen record is, en null als de DNS-opvraging zelf mislukte.
export async function txt(name, { nxIsEmpty = false } = {}) {
  try { return (await resolver.resolveTxt(name)).map((r) => r.join('')); } catch (e) {
    if (e.code === 'ENODATA' || (nxIsEmpty && e.code === 'ENOTFOUND')) return [];
    return null;
  }
}

async function dnssecEnabled(domain) {
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=SOA&do=1`, {
      headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(5000),
    });
    // Status 0 = gelukt. Bij elke andere uitkomst weten we het niet, en dat is iets anders dan 'staat uit'.
    const j = r.ok ? await r.json() : null;
    return j?.Status === 0 ? j.AD === true : null;
  } catch { return null; }
}

async function caaRecords(domain) {
  // CAA geldt ook via bovenliggende domeinen, maar we kijken naar het domein zelf.
  try { return await resolver.resolveCaa(domain); } catch (e) { return e.code === 'ENODATA' ? [] : null; }
}

// Uitgevers die alle drie toegestaan moeten zijn, anders kan het certificaat niet vernieuwd worden.
// Bron: https://help.shopify.com/en/manual/domains/ssl. Staat ook in web/lib/advies.ts (UITGEVERS), houd die gelijk.
const CAA_NODIG = { shopify: ['letsencrypt.org', 'pki.goog', 'ssl.com'] };

/** Welke uitgevers ontbreken in een bestaand CAA-record? Zonder issue-regel is er geen beperking. */
export function caaMist(records, cms) {
  const issue = (records || []).filter((r) => typeof r.issue === 'string').map((r) => r.issue.split(';')[0].trim().toLowerCase());
  if (!issue.length || !CAA_NODIG[cms]) return null;
  const mist = CAA_NODIG[cms].filter((u) => !issue.includes(u));
  return mist.length ? { mist, nu: [...new Set(issue.filter(Boolean))] } : null;
}

/** Welk systeem draait er achter de site? Alleen op basis van wat de homepage laat zien. */
export function herkenPlatform(headers, html) {
  const h = (k) => String(headers[k] || '');
  const cms = /wp-content\/|wp-includes\/|content=["']wordpress/i.test(html) ? 'wordpress'
    : /cdn\.shopify\.com|shopify\.theme/i.test(html) || h('x-shopid') ? 'shopify'
    : /static\.wixstatic\.com|x-wix/i.test(html) || h('x-wix-request-id') ? 'wix'
    : /squarespace\.com|static1\.squarespace/i.test(html) ? 'squarespace'
    : /content=["']joomla/i.test(html) || /\/media\/(jui|vendor\/joomla)/i.test(html) ? 'joomla'
    : /content=["']drupal/i.test(html) || h('x-generator').match(/drupal/i) ? 'drupal'
    : /\/_next\/static\//.test(html) ? 'nextjs' : null;
  const sv = `${h('server')} ${h('x-powered-by')}`;
  const server = h('x-vercel-id') ? 'vercel' : /netlify/i.test(sv) ? 'netlify' : /litespeed/i.test(sv) ? 'litespeed' : /apache/i.test(sv) ? 'apache' : /nginx|openresty/i.test(sv) ? 'nginx' : /iis/i.test(sv) ? 'iis' : null;
  return { cms, server, via_cloudflare: Boolean(h('cf-ray')) };
}

let wpLatest = { at: 0, version: null, offers: [] };
async function wpVersies() {
  if (Date.now() - wpLatest.at < 6 * 3600e3 && wpLatest.version) return wpLatest;
  try {
    const r = await fetch('https://api.wordpress.org/core/version-check/1.7/', { signal: AbortSignal.timeout(5000) });
    const j = await r.json();
    wpLatest = { at: Date.now(), version: j.offers?.[0]?.current || null, offers: (j.offers || []).map((o) => o.current).filter(Boolean) };
  } catch { /* geen internet naar wordpress.org: sla de vergelijking over */ }
  return wpLatest;
}
export async function latestWordPress() { return (await wpVersies()).version; }

/**
 * Is deze WordPress-versie verouderd? De vorige hoofdversie met de laatste update telt nog als bij:
 * vlak na een nieuwe hoofdversie (7.2 op 8-12-2026) zou anders elke nette site op 7.1.5 een D krijgen.
 * In elke reeks moet de laatste update er wel op staan: 7.2 is verouderd zodra 7.2.1 er is.
 * offers: de nieuwste versie per hoofdreeks, zoals wordpress.org ze geeft.
 */
export function wpVerouderd(versie, offers) {
  const reeks = (v) => v.split('.').slice(0, 2).join('.');
  const reeksen = [...new Set(offers.map(reeks))].sort((a, b) => cmpVersion(b, a));
  if (!reeksen.length || cmpVersion(reeks(versie), reeksen[0]) > 0) return false;
  if (!reeksen.slice(0, 2).includes(reeks(versie))) return true;
  const laatste = offers.filter((o) => reeks(o) === reeks(versie)).sort(cmpVersion).at(-1);
  return cmpVersion(versie, laatste) < 0;
}

export function cmpVersion(a, b) {
  const pa = a.split('.').map((x) => parseInt(x, 10) || 0);
  const pb = b.split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

// Laatste dag met beveiligingsupdates per PHP-versie. Bron: https://www.php.net/supported-versions.php
const PHP_TOT = [['8.2', Date.UTC(2027, 0, 1)], ['8.3', Date.UTC(2028, 0, 1)], ['8.4', Date.UTC(2029, 0, 1)], ['8.5', Date.UTC(2030, 0, 1)]];
/** De oudste PHP-versie die nu nog beveiligingsupdates krijgt. */
export const phpMinimum = (nu = Date.now()) => (PHP_TOT.find(([, tot]) => nu < tot) ?? PHP_TOT.at(-1))[0];

// Herkent software en versies uit headers en HTML.
export async function detectSoftware(headers, html) {
  const found = [];
  const outdated = [];
  const server = String(headers.server || '');
  const powered = String(headers['x-powered-by'] || '');

  const sv = server.match(/(apache|nginx|microsoft-iis|litespeed|openresty)\/([\d.]+)/i);
  if (sv) found.push({ naam: sv[1], versie: sv[2], bron: 'Server-header' });
  const php = (powered + ' ' + server).match(/php\/([\d.]+)/i);
  if (php) {
    found.push({ naam: 'PHP', versie: php[1], bron: 'X-Powered-By-header' });
    if (cmpVersion(php[1], phpMinimum()) < 0) outdated.push(`PHP ${php[1]} (krijgt geen beveiligingsupdates meer)`);
  }
  const asp = powered.match(/asp\.net/i) && headers['x-aspnet-version'];
  if (asp) found.push({ naam: 'ASP.NET', versie: String(headers['x-aspnet-version']), bron: 'X-AspNet-Version-header' });

  // Er kunnen meer generator-tags zijn: een sliderplugin zet er vaak een vóór die van WordPress zelf.
  const generators = [...tags(html)].filter((t) => t.naam === 'meta' && t.a.name?.trim().toLowerCase() === 'generator' && t.a.content)
    .map((t) => t.a.content.slice(0, 300));
  const gen = generators.find((t) => /^wordpress\s*\d/i.test(t)) ?? generators[0];
  if (gen) {
    const g = gen;
    const wp = g.match(/wordpress\s*(\d+(?:\.\d+)*)/i);
    if (wp) {
      found.push({ naam: 'WordPress', versie: wp[1], bron: 'generator-tag' });
      const { version, offers } = await wpVersies();
      if (version && wpVerouderd(wp[1], offers)) outdated.push(`WordPress ${wp[1]} (nieuwste is ${version})`);
    } else {
      const other = g.match(/(joomla!?|drupal|typo3|wix|squarespace|shopify|magento|prestashop)[^\d]*([\d.]+)?/i);
      if (other) found.push({ naam: other[1], versie: other[2] || null, bron: 'generator-tag' });
    }
  }
  // jQuery onder 3.5.0 heeft bekende lekken.
  const jq = html.match(/jquery[.-]?(\d{1,4}\.\d{1,4}\.\d{1,4})(?:\.min)?\.js/i) || html.match(/\/v?(\d{1,4}\.\d{1,4}\.\d{1,4})\/jquery(?:\.slim)?(?:\.min)?\.js/i)
    // Alleen bij WordPress zelf is ver= de versie van jQuery. Thema's zetten er vaak hun eigen versie achter.
    || html.match(/\/wp-includes\/js\/jquery\/jquery(?:\.min)?\.js\?ver=(\d{1,4}\.\d{1,4}\.\d{1,4})/i);
  if (jq) {
    found.push({ naam: 'jQuery', versie: jq[1], bron: 'scriptnaam' });
    if (cmpVersion(jq[1], '3.5.0') < 0) outdated.push(`jQuery ${jq[1]} (versies onder 3.5.0 hebben bekende lekken)`);
  }
  const versionVisible = found.some((f) => f.versie && f.bron !== 'scriptnaam');
  return { found, outdated, versionVisible };
}

/** Een cookie die de server juist wist: leeg, of met een verloopdatum die al voorbij is. */
function wordtGewist(c) {
  const leeftijd = c.match(/;\s*max-age\s*=\s*"?(-?\d+)/i);
  if (leeftijd) return Number(leeftijd[1]) <= 0;
  return Date.parse(c.match(/;\s*expires\s*=\s*([^;]+)/i)?.[1] ?? '') < Date.now();
}

export function checkCookies(setCookies) {
  const bad = [];
  for (const c of setCookies) {
    if (wordtGewist(c)) continue;
    const name = c.split('=')[0].trim();
    const l = c.toLowerCase();
    const missing = [];
    if (!/;\s*secure/.test(l)) missing.push('Secure');
    if (!/;\s*samesite=/.test(l)) missing.push('SameSite');
    // HttpOnly alleen verwachten bij cookies die op een sessie lijken.
    // Een XSRF- of CSRF-cookie is er juist om door een script gelezen te worden.
    if (/sess|auth|token|login|sid|wordpress_logged/i.test(name) && !/[cx]srf/i.test(name) && !/;\s*httponly/.test(l)) missing.push('HttpOnly');
    if (missing.length) bad.push(`${name} (mist ${missing.join(', ')})`);
  }
  return bad;
}

/** Geldigheid uit de HSTS-header, in seconden. De waarde mag tussen aanhalingstekens staan. */
export const hstsDuur = (h) => parseInt(h.match(/max-age\s*=\s*"?\s*(\d+)/i)?.[1] || '0', 10);

const metaCsp = (html) => [...tags(html)].some((t) => t.naam === 'meta' && t.a['http-equiv']?.trim().toLowerCase() === 'content-security-policy' && t.a.content?.trim());
const datum = (d) => d.toLocaleDateString('nl-NL', { timeZone: 'Europe/Amsterdam' });

/** Onderdelen die de browser via http:// ophaalt. Een link naar een andere pagina telt niet. */
export function mixedContent(html, csp = '') {
  // Met deze regel maakt de browser er zelf https van.
  if (/upgrade-insecure-requests/i.test(csp)) return [];
  const hits = new Set();
  for (const { naam, a } of tags(html)) {
    if (naam === 'meta' && a['http-equiv']?.trim().toLowerCase() === 'content-security-policy' && /upgrade-insecure-requests/i.test(a.content || '')) return [];
    let adres = null;
    if (['script', 'img', 'iframe', 'source', 'video', 'audio', 'embed'].includes(naam)) adres = a.src;
    else if (naam === 'link' && /(^|\s)(stylesheet|icon|preload)(\s|$)/i.test(a.rel || '')) adres = a.href;
    if (hits.size < 5 && /^\s*http:\/\//i.test(adres || '')) hits.add(adres.trim().slice(0, 300).toWellFormed());
  }
  return [...hits];
}

/** Welke firewall hield ons tegen? Alleen als het antwoord dat duidelijk laat zien, anders null. */
export function welkeFirewall(headers, html = '') {
  const server = String(headers.server || '');
  if (headers['x-amzn-waf-action'] || /awsWafCookieDomainList|\.awswaf\.com\//.test(html)) return 'AWS WAF';
  if (headers['x-datadome']) return 'DataDome';
  if (headers['x-iinfo'] || /_Incapsula_Resource/.test(html)) return 'Imperva';
  if (headers['x-sucuri-id'] || /sucuri_cloudproxy_js/.test(html)) return 'Sucuri';
  if (headers['x-vercel-mitigated']) return 'Vercel';
  if (/\/\.well-known\/(sg)?captcha\//i.test(html)) return 'SiteGround';
  if (/akamaighost/i.test(server)) return 'Akamai';
  if (headers['cf-mitigated'] || /^cloudflare$/i.test(server)) return 'Cloudflare';
  return null;
}

/** Laat de site onze scanner niet binnen? Geeft de uitleg voor de bezoeker, of null. */
export function weigering(status, headers, html) {
  const klein = html.length < 60_000 ? html : '';
  const firewall = headers['cf-mitigated'] || headers['x-vercel-mitigated'] || headers['x-amzn-waf-action']
    || /_Incapsula_Resource|sucuri_cloudproxy_js|\/\.well-known\/(sg)?captcha\/|awsWafCookieDomainList/i.test(klein);
  // Zo'n pagina zegt letterlijk: Your location (US) has been disallowed. Gezien bij pricoh.nl op 30-12-2026.
  if (/your location\s*\([A-Z]{2}\) has been disallowed/i.test(klein)) {
    return 'De website is online, maar laat alleen bezoekers uit bepaalde landen toe. Onze scanner staat in Duitsland en wordt geweigerd. Dat zegt niets over hoe veilig de site is. We zien niet de echte pagina en geven dus geen cijfer. Is het jouw site? Vraag dan je hostingpartij of webbouwer om HackWijzer-scanner door te laten.';
  }
  // 202 is geen gewoon antwoord voor een voorpagina: AWS WAF en SiteGround sturen zo hun controle.
  if (firewall || [202, 403, 406, 429].includes(status)) {
    const naam = welkeFirewall(headers, klein);
    return `De website is online, maar de beveiliging ervan houdt onze scanner tegen (${naam ? `${naam}, ` : ''}code ${status}). Dat zegt niets over hoe veilig de site is. We zien niet de echte pagina en geven dus geen cijfer. Is het jouw site? Vraag dan je hostingpartij of webbouwer om HackWijzer-scanner door te laten.`;
  }
  if (status === 401) return 'Deze website zit achter een wachtwoord. We kunnen hem dus niet bekijken en geven geen cijfer.';
  return null;
}

/**
 * Is dit de echte site, of een foutpagina of een controle van een firewall? Over zo'n pagina geven we geen cijfer:
 * de instellingen, cookies en software zijn dan niet die van de site. Geeft de uitleg voor de bezoeker, of null.
 */
export function geenEchtePagina(status, headers, html) {
  const reden = weigering(status, headers, html);
  if (reden) return reden;
  if (status >= 500) return `De website geeft nu een foutmelding (${status}). Probeer het later opnieuw, als de site weer werkt.`;
  if (status < 200 || status >= 300) return `Op dit adres staat geen gewone pagina: de website geeft foutmelding ${status}. We geven dus geen cijfer. Klopt het adres?`;
  return null;
}

/**
 * Stuurt de site eerst naar een cookiescherm op een ander domein (zoals nu.nl naar myprivacy.dpgmedia.nl)? Dan zien
 * we de instellingen van dat scherm en niet die van de site zelf.
 */
export function cookieschermElders(host, eindUrl) {
  const u = new URL(eindUrl);
  return hoofddomein(u.hostname) !== hoofddomein(host) && /^\/(consent|privacy-?gate|cookie-?wall)(\/|$)/i.test(u.pathname);
}

// De andere variant van het adres (met of zonder www). Alleen voor een kaal domein
// (voorbeeld.nl) of www.voorbeeld.nl; andere subdomeinen (shop.voorbeeld.nl) slaan we over.
export function wwwVariant(host) {
  if (/^www\./.test(host)) return host.slice(4);
  return host.split('.').length === 2 ? `www.${host}` : null;
}

// Oordeel over de andere variant. altTls: uitkomst van tlsProbe (of null), eindHost: waar de
// andere variant uiteindelijk uitkomt (of null als die niet te laden was), hoofdHost: waar het
// gescande adres zelf uitkomt.
export function oordeelWww({ host, alt, altTls, eindHost, hoofdHost }) {
  if (altTls && altTls.ok && !altTls.authorized) {
    return ['www.cert', `${alt} geeft een certificaatfout (${altTls.authError || 'ongeldig'}).`];
  }
  if (altTls && !altTls.ok) return ['www.cert', `${alt} heeft geen werkende beveiligde verbinding.`];
  if (!eindHost) return null; // niet te laden: geen oordeel
  if (eindHost === hoofdHost) {
    // Woont de site op de andere variant, dan is het gescande adres juist degene die doorstuurt.
    return ['www.ok', alt === hoofdHost && host ? `${host} stuurt door naar ${alt}.` : `${alt} stuurt door naar ${hoofdHost}.`];
  }
  if (eindHost === alt && hoofdHost !== alt) return ['www.dubbel', `${alt} en ${hoofdHost} tonen allebei de site, zonder door te sturen.`];
  return null; // komt ergens anders uit: geen oordeel
}

// Hier krijgt iedereen een eigen subdomein. Mail en DNS zijn van de aanbieder, dus daar oordelen we niet over.
const PLATFORM = /\.(vercel\.app|netlify\.app|pages\.dev|workers\.dev|github\.io|web\.app|firebaseapp\.com|herokuapp\.com|onrender\.com|azurewebsites\.net|myshopify\.com|wixsite\.com|wordpress\.com|blogspot\.com|weebly\.com|webnode\.(nl|com|page)|jouwweb\.(nl|site)|webflow\.io|squarespace\.com|business\.site)$/;

/**
 * Mail- en DNS-gegevens. shop.voorbeeld.nl heeft meestal geen eigen SPF, DMARC, CAA of DNSSEC: dan geldt wat er
 * bij voorbeeld.nl staat. null of undefined = geen oordeel.
 */
export async function domeinGegevens(domain, { haalTxt = txt, haalDnssec = dnssecEnabled, haalCaa = caaRecords } = {}) {
  if (PLATFORM.test(domain)) return {};
  const hoofd = hoofddomein(domain);
  const opHoofd = async (eigen, haal) => (eigen || domain === hoofd ? eigen : haal());
  const spf = (l) => (l?.some((t) => /^v=spf1/i.test(t)) ? l : null);
  const dmarc = (l) => (l?.some((t) => /^v=dmarc1/i.test(t)) ? l : null);
  const [spfTxt, dmarcTxt, dnssec, caa] = await Promise.all([
    domain === hoofd ? haalTxt(domain) : haalTxt(domain, { nxIsEmpty: true }).then((l) => opHoofd(spf(l), () => haalTxt(hoofd))),
    haalTxt(`_dmarc.${domain}`, { nxIsEmpty: true }).then((l) => (domain === hoofd ? l : opHoofd(dmarc(l), () => haalTxt(`_dmarc.${hoofd}`, { nxIsEmpty: true })))),
    haalDnssec(hoofd),
    haalCaa(domain).then((l) => (domain === hoofd ? l : opHoofd(l?.length ? l : null, () => haalCaa(hoofd)))),
  ]);
  return { spfTxt, dmarcTxt, dnssec, caa };
}

const SPF = ['mail.spf', 'mail.spf-dubbel', 'mail.spf-open'];
/** [sleutel, detail] voor de TXT-records van een domein. */
export function oordeelSpf(records) {
  const spf = records.filter((t) => /^v=spf1(\s|$)/i.test(t));
  if (!spf.length) return ['mail.spf', null];
  if (spf.length > 1) return ['mail.spf-dubbel', spf.join(' | ')];
  if (/\s[+?]?all\b/i.test(spf[0]) && !/\s[~-]all\b/i.test(spf[0])) return ['mail.spf-open', spf[0]];
  return ['mail.spf.ok', spf[0]];
}

// Deze oordelen kloppen alleen als we de echte pagina zagen. Een firewall kan ze ook veroorzaken.
const ALLEEN_MET_PAGINA = ['redirect.geen', 'https.geen', 'www.cert'];

/**
 * De metingen van de gratis scan, nog zonder cijfer. De volledige check (diep.js) bouwt hierop verder.
 * beperkt: laat de site ons niet binnen, geef dan wat zonder de pagina te zien is, met de uitleg in meta.beperkt.
 * Zonder beperkt is dat een UserError.
 */
export async function verzamelBasis(host, { onStep = () => {}, beperkt = false } = {}) {
  const results = []; // { sleutel, detail, data? }
  const add = (sleutel, detail = null) => results.push({ sleutel, detail });
  // niet_gemeten: hierover konden we deze keer niets zeggen. Bij het vergelijken telt dat niet als opgelost, en de
  // volgende keer niet als nieuw.
  const meta = { host, gescand_op: new Date().toISOString(), user_agent: USER_AGENT, niet_gemeten: [] };
  const onbekend = (...sleutels) => meta.niet_gemeten.push(...sleutels);

  // E-mail en DNS zijn openbare gegevens: die zien we ook als de site ons weigert.
  const meetDomein = async () => {
    onStep('E-mail en domein controleren');
    const domain = baseDomain(host);
    const { spfTxt, dmarcTxt, dnssec, caa } = await domeinGegevens(domain);
    if (spfTxt) {
      const [sleutel, detail] = oordeelSpf(spfTxt);
      add(sleutel, detail);
    } else onbekend(...SPF);
    const dmarc = dmarcTxt?.find((t) => /^v=dmarc1/i.test(t));
    if (!dmarcTxt || !spfTxt) onbekend('mail.dmarc', 'mail.dmarc-zwak'); // DNS niet bereikbaar: niets oordelen
    else if (!dmarc) add('mail.dmarc');
    else {
      const p = (dmarc.match(/;\s*p=(\w+)/i) || [])[1]?.toLowerCase();
      add(p === 'none' || !p ? 'mail.dmarc-zwak' : 'mail.dmarc.ok', dmarc);
    }
    if (dnssec != null) add(dnssec ? 'dns.dnssec.ok' : 'dns.dnssec');
    else onbekend('dns.dnssec');
    if (caa) {
      // Het record op het hoofddomein telt alleen zeker mee voor het hoofddomein en www.
      const mist = [domain, `www.${domain}`].includes(host) ? caaMist(caa, meta.platform?.cms) : null;
      if (mist) add('dns.caa.mist', `Nu toegestaan: ${mist.nu.join(', ') || 'niemand'}. Ontbreekt: ${mist.mist.join(', ')}.`);
      else add(caa.length ? 'dns.caa.ok' : 'dns.caa');
    } else onbekend('dns.caa', 'dns.caa.mist');
  };
  const zonderPagina = async (reden) => {
    if (!beperkt) throw new UserError(reden);
    const houden = results.filter((r) => !ALLEEN_MET_PAGINA.includes(r.sleutel));
    onbekend(...results.filter((r) => ALLEEN_MET_PAGINA.includes(r.sleutel)).map((r) => r.sleutel));
    results.splice(0, results.length, ...houden);
    await meetDomein();
    meta.beperkt = reden;
    return { results, meta, page: null };
  };

  const addrs = await resolvePublic(host);
  meta.ip = dev() ? null : addrs.map((a) => a.address);

  // 1. Certificaat en versleuteling
  onStep('Het slotje bekijken');
  let main = await tlsZeker(host, addrs);
  let httpsWorks = main.ok;

  // 2. Doorsturen naar https. Eerst ophalen, want lukt de beveiligde verbinding niet, dan zegt dit of dat klopt.
  let page = null;
  let plain = null, plainFout = null;
  try { plain = await fetchFollow(`http://${host}/`); } catch (e) { plainFout = e; }
  const eindHttps = plain?.final.url.startsWith('https:');
  if (!httpsWorks && eindHttps && new URL(plain.final.url).hostname === host) {
    // De pagina kwam wél beveiligd binnen. De eerdere mislukking was dus een hapering.
    main = await tlsZeker(host, addrs);
    httpsWorks = true;
  }

  if (main.ok) {
    const c = main.cert || {};
    const validTo = c.valid_to ? new Date(c.valid_to) : null;
    const days = validTo ? Math.floor((validTo - Date.now()) / 86400e3) : null;
    meta.certificaat = {
      uitgever: c.issuer?.O || c.issuer?.CN || null,
      geldig_tot: validTo ? validTo.toISOString() : null,
      dagen_geldig: days,
      protocol: main.protocol,
    };
    const keten = main.authorized || (days !== null && days < 0) ? null : await beoordeelKeten(host, main);
    if (days !== null && days < 0) add('cert.verlopen', `Verlopen op ${datum(validTo)}.`);
    else if (!main.authorized && keten === 'ongeldig') add('cert.ongeldig', main.authError);
    else {
      if (!main.authorized && keten === null) onbekend('cert.ongeldig', 'cert.keten');
      if (keten === 'keten') add('cert.keten');
      if (validTo && verlooptBijna({ van: new Date(c.valid_from), tot: validTo })) add('cert.bijna-verlopen', `Nog ${days} dagen geldig (tot ${datum(validTo)}).`);
      else if (main.authorized) add('cert.ok', days !== null ? `Geldig tot ${datum(validTo)}, uitgegeven door ${meta.certificaat.uitgever}.` : null);
    }

    onStep('Versleuteling controleren');
    const legacyOpts = { ciphers: 'DEFAULT:@SECLEVEL=0', minVersion: 'TLSv1' };
    // Node vraagt zelf om de nieuwste versie. Koos de server TLS 1.2, dan kent hij 1.3 dus niet.
    const t13 = main.protocol === 'TLSv1.3';
    const [t10, t11] = await Promise.all([
      tlsProbe(host, addrs, { ...legacyOpts, maxVersion: 'TLSv1' }),
      tlsProbe(host, addrs, { ...legacyOpts, maxVersion: 'TLSv1.1' }),
    ]);
    const old = [t10.ok && t10.protocol === 'TLSv1' && 'TLS 1.0', t11.ok && t11.protocol === 'TLSv1.1' && 'TLS 1.1'].filter(Boolean);
    if (old.length) add('tls.oud', `Nog aangeboden: ${old.join(' en ')}.`);
    if (!t13) add('tls.geen-13');
    if (!old.length && t13) add('tls.ok', 'Alleen moderne versies (TLS 1.2/1.3).');
  } else if (httpsWorks) {
    onbekend('cert.verlopen', 'cert.ongeldig', 'cert.keten', 'cert.bijna-verlopen', 'tls.oud', 'tls.geen-13');
  } else if (eindHttps) {
    // De site woont op een ander adres (meestal met of zonder www) en werkt daar wel beveiligd.
    add('www.cert', `${host} heeft geen werkende beveiligde verbinding, ${new URL(plain.final.url).hostname} wel.`);
  } else if (plain) {
    add('https.geen', 'Er kon geen beveiligde verbinding worden gemaakt op poort 443.');
  }

  onStep('Doorsturen naar https bekijken');
  if (plain) {
    if (eindHttps) add('redirect.ok');
    else if (httpsWorks) add('redirect.geen', 'http:// blijft op de onbeveiligde versie.');
    if (!httpsWorks) { page = plain.final; meta.eind_url = page.url; meta.status = page.status; }
  } else if (httpsWorks) {
    const stappen = plainFout.keten || [];
    // Hij stuurde wel door naar https, maar daarna ging er iets mis.
    if (stappen.some((x) => x.location && /^https:/i.test(URL.parse(x.location, x.url)?.href || ''))) add('redirect.ok');
    // Poort 80 dicht is prima als https werkt. Bij een andere fout weten we het niet en oordelen we niet.
    else if (!stappen.length && (plainFout.message === 'timeout' || ['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH'].includes(plainFout.code))) add('redirect.ok', 'De onbeveiligde versie is helemaal niet bereikbaar.');
    else onbekend('redirect.geen');
  }

  // 3. Homepage via https: headers, cookies, software, inhoud
  onStep('Instellingen van de server lezen');
  if (httpsWorks) {
    try {
      const r = await fetchFollow(`https://${host}/`);
      page = r.final;
      meta.eind_url = page.url;
      meta.status = page.status;
    } catch (e) {
      // De verbinding lukte wel, maar de pagina kwam niet. Zo weigeren sommige firewalls een scanner: zonder antwoord.
      if (!page) return zonderPagina('De website is bereikbaar, maar stuurt onze scanner geen pagina. Meestal komt dat door een firewall die scanners tegenhoudt. Doet de site het in je eigen browser ook niet, probeer het dan later opnieuw.');
    }
  }
  if (!page) throw new Error('De website reageerde niet.');
  const geweigerd = weigering(page.status, page.headers, page.body || '');
  if (geweigerd) return zonderPagina(geweigerd);
  const reden = geenEchtePagina(page.status, page.headers, page.body || '');
  if (reden) throw new UserError(reden);
  if (cookieschermElders(host, page.url)) {
    return zonderPagina(`Deze website toont eerst een cookiescherm op een ander adres (${new URL(page.url).hostname}). Daar komt onze scanner niet voorbij, want we klikken nergens op akkoord. We zien de site zelf dus niet en geven geen cijfer.`);
  }
  const h = page.headers;
  const onHttps = page.url.startsWith('https:');

  if (onHttps) {
    const hsts = String(h['strict-transport-security'] || '');
    if (!hsts) add('hsts.ontbreekt');
    else {
      const age = hstsDuur(hsts);
      add(age < 15552000 ? 'hsts.kort' : 'hsts.ok', `max-age=${age}`);
    }
  }
  const csp = String(h['content-security-policy'] || '');
  add(csp || metaCsp(page.body || '') ? 'header.csp.ok' : 'header.csp');
  const xfo = String(h['x-frame-options'] || '');
  // De waarde gaat mee: bij DENY hoort een ander CSP-advies dan bij SAMEORIGIN (web/lib/advies.ts).
  if (xfo || /frame-ancestors/i.test(csp)) add('header.frame.ok', xfo ? `X-Frame-Options: ${xfo.slice(0, 60)}` : null);
  else add('header.frame');
  add(/nosniff/i.test(String(h['x-content-type-options'] || '')) ? 'header.xcto.ok' : 'header.xcto');
  add(h['referrer-policy'] ? 'header.referrer.ok' : 'header.referrer');
  add(h['permissions-policy'] ? 'header.permissions.ok' : 'header.permissions');
  const badCookies = checkCookies(page.setCookies);
  if (page.setCookies.length) add(badCookies.length ? 'cookies.onveilig' : 'cookies.ok', badCookies.length ? badCookies.slice(0, 5).join('; ') : null);

  onStep('Software herkennen');
  const sw = await detectSoftware(h, page.body || '');
  meta.software = sw.found;
  meta.platform = herkenPlatform(h, page.body || '');
  meta.voorproef = voorproef(meta.platform.cms, page.body || '', page.url);
  if (sw.outdated.length) add('software.verouderd', sw.outdated.join('; '));
  if (sw.versionVisible) add('software.versie-zichtbaar', sw.found.filter((f) => f.versie).map((f) => `${f.naam} ${f.versie}`).join(', '));
  if (!sw.outdated.length) add('software.ok');

  if (onHttps) {
    const mixed = mixedContent(page.body || '', csp);
    add(mixed.length ? 'inhoud.gemengd' : 'inhoud.ok', mixed.length ? mixed.join(', ') : null);
  }

  // 4. E-mail en DNS (openbare gegevens)
  await meetDomein();

  // 5. Met en zonder www: werkt de andere variant ook, en stuurt die door naar hetzelfde adres?
  const alt = wwwVariant(host);
  if (httpsWorks && onHttps && alt) {
    onStep('Adres met en zonder www vergelijken');
    let altAddrs = null;
    try { altAddrs = await resolvePublic(alt); } catch { /* bestaat niet: geen oordeel */ }
    if (altAddrs) {
      const altTls = await tlsZeker(alt, altAddrs);
      // Ontbreekt alleen het tussencertificaat, dan werkt dit adres bij de meeste bezoekers gewoon.
      if (altTls.ok && !altTls.authorized && (await beoordeelKeten(alt, altTls)) !== 'ongeldig') altTls.authorized = true;
      let eindHost = null;
      try {
        const r = await fetchFollow(`${altTls.ok ? 'https' : 'http'}://${alt}/`, { maxBody: 50000, timeout: 8000 });
        eindHost = new URL(r.final.url).hostname;
      } catch { /* niet te laden */ }
      const o = oordeelWww({ host, alt, altTls, eindHost, hoofdHost: new URL(page.url).hostname });
      if (o) add(o[0], o[1]);
      else onbekend('www.cert', 'www.dubbel');
    }
  }

  // 6. security.txt
  onStep('Contactpunt zoeken');
  if (httpsWorks) {
    try {
      // Met doorverwijzingen, want vaak staat het bestand alleen op het adres met (of zonder) www.
      const { final: st } = await fetchFollow(`https://${host}/.well-known/security.txt`, { maxBody: 20000, timeout: 6000 });
      const okTxt = st.status === 200 && st.url.startsWith('https:') && /^[ \t\ufeff]*contact:/im.test(st.body) && !/<html/i.test(st.body);
      // Alleen een duidelijk "bestaat niet" telt als ontbrekend, niet een storing of een blokkade.
      if (okTxt || st.status === 200 || st.status === 404 || st.status === 410) add(okTxt ? 'securitytxt.ok' : 'securitytxt');
      else onbekend('securitytxt');
    } catch { onbekend('securitytxt'); }
  }

  return { results, meta, page };
}

// Zet metingen om in bevindingen met uitleg, en berekent het cijfer.
export function maakRapport(results, meta) {
  const findings = results.map(({ sleutel, detail, data }) => {
    const c = CATALOG[sleutel];
    return {
      sleutel, detail, groep: c.groep, groep_titel: GROUPS[c.groep], ok: !!c.ok,
      ernst: c.ok ? 'ok' : c.ernst, titel: c.titel, uitleg: c.uitleg || null, oplossing: c.oplossing || null,
      aftrek: c.aftrek || 0, plafond: c.plafond || null, ...(data ? { data } : {}),
    };
  });
  const { punten, cijfer } = grade(findings);
  return { cijfer, punten, findings, meta };
}

export async function runPassiveScan(host, opties = {}) {
  const { results, meta } = await verzamelBasis(host, { ...opties, beperkt: true });
  const rapport = maakRapport(results, meta);
  // Een cijfer over een halve meting zou te hoog uitvallen.
  return meta.beperkt ? { ...rapport, cijfer: null, punten: null } : rapport;
}
