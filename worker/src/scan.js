// De gratis passieve scan: alleen wat elke browser ook ziet, hooguit ~15 verzoeken.
import tls from 'node:tls';
import { Resolver } from 'node:dns/promises';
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
    const j = await r.json();
    return j.AD === true;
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
    // PHP 8.1 en ouder krijgen geen beveiligingsupdates meer (8.1: sinds eind 2025, 8.2: per 31-12-2026).
    const phpMin = Date.now() >= Date.UTC(2027, 0, 1) ? '8.3' : '8.2';
    if (cmpVersion(php[1], phpMin) < 0) outdated.push(`PHP ${php[1]} (krijgt geen beveiligingsupdates meer)`);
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
  const jq = html.match(/jquery[.-]?(\d{1,4}\.\d{1,4}\.\d{1,4})(?:\.min)?\.js/i) || html.match(/jquery\.js\?ver=(\d{1,4}\.\d{1,4}\.\d{1,4})/i);
  if (jq) {
    found.push({ naam: 'jQuery', versie: jq[1], bron: 'scriptnaam' });
    if (cmpVersion(jq[1], '3.5.0') < 0) outdated.push(`jQuery ${jq[1]} (versies onder 3.5.0 hebben bekende lekken)`);
  }
  const versionVisible = found.some((f) => f.versie && f.bron !== 'scriptnaam');
  return { found, outdated, versionVisible };
}

function checkCookies(setCookies) {
  const bad = [];
  for (const c of setCookies) {
    const name = c.split('=')[0].trim();
    const l = c.toLowerCase();
    const missing = [];
    if (!/;\s*secure/.test(l)) missing.push('Secure');
    if (!/;\s*samesite=/.test(l)) missing.push('SameSite');
    // HttpOnly alleen verwachten bij cookies die op een sessie lijken.
    if (/sess|auth|token|login|sid|wordpress_logged/i.test(name) && !/;\s*httponly/.test(l)) missing.push('HttpOnly');
    if (missing.length) bad.push(`${name} (mist ${missing.join(', ')})`);
  }
  return bad;
}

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

/**
 * Is dit de echte site, of een foutpagina of een controle van een firewall? Over zo'n pagina geven we geen cijfer:
 * de instellingen, cookies en software zijn dan niet die van de site. Geeft de uitleg voor de bezoeker, of null.
 */
export function geenEchtePagina(status, headers, html) {
  const firewall = headers['cf-mitigated'] || headers['x-vercel-mitigated']
    || (html.length < 60_000 && /_Incapsula_Resource|sucuri_cloudproxy_js|\/\.well-known\/(sg)?captcha\//i.test(html));
  if (firewall || [403, 406, 429].includes(status)) {
    return 'De beveiliging van deze website houdt onze scanner tegen. We zien daardoor niet de echte site en geven dus geen cijfer. Is het jouw site? Vraag dan je hostingpartij of webbouwer om HackWijzer-scanner door te laten.';
  }
  if (status === 401) return 'Deze website zit achter een wachtwoord. We kunnen hem dus niet bekijken en geven geen cijfer.';
  if (status >= 500) return `De website geeft nu een foutmelding (${status}). Probeer het later opnieuw, als de site weer werkt.`;
  if (status < 200 || status >= 300) return `Op dit adres staat geen gewone pagina: de website geeft foutmelding ${status}. We geven dus geen cijfer. Klopt het adres?`;
  return null;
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

// De metingen van de gratis scan, nog zonder cijfer. De volledige check (diep.js) bouwt hierop verder.
export async function verzamelBasis(host, { onStep = () => {} } = {}) {
  const results = []; // { sleutel, detail, data? }
  const add = (sleutel, detail = null) => results.push({ sleutel, detail });
  const meta = { host, gescand_op: new Date().toISOString(), user_agent: USER_AGENT };

  const addrs = await resolvePublic(host);
  meta.ip = dev() ? null : addrs.map((a) => a.address);

  // 1. Certificaat en versleuteling
  onStep('Het slotje bekijken');
  const main = await tlsProbe(host, addrs);
  let httpsWorks = main.ok;
  if (!main.ok) {
    add('https.geen', 'Er kon geen beveiligde verbinding worden gemaakt op poort 443.');
  } else {
    const c = main.cert || {};
    const validTo = c.valid_to ? new Date(c.valid_to) : null;
    const days = validTo ? Math.floor((validTo - Date.now()) / 86400e3) : null;
    meta.certificaat = {
      uitgever: c.issuer?.O || c.issuer?.CN || null,
      geldig_tot: validTo ? validTo.toISOString() : null,
      dagen_geldig: days,
      protocol: main.protocol,
    };
    if (days !== null && days < 0) add('cert.verlopen', `Verlopen op ${validTo.toLocaleDateString('nl-NL')}.`);
    else if (!main.authorized) add('cert.ongeldig', main.authError);
    else if (days !== null && days < 21) add('cert.bijna-verlopen', `Nog ${days} dagen geldig (tot ${validTo.toLocaleDateString('nl-NL')}).`);
    else add('cert.ok', days !== null ? `Geldig tot ${validTo.toLocaleDateString('nl-NL')}, uitgegeven door ${meta.certificaat.uitgever}.` : null);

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
  }

  // 2. Doorsturen naar https
  onStep('Doorsturen naar https bekijken');
  let page = null;
  try {
    const plain = await fetchFollow(`http://${host}/`);
    const eindHttps = plain.final.url.startsWith('https:');
    if (httpsWorks) add(eindHttps ? 'redirect.ok' : 'redirect.geen', eindHttps ? null : 'http:// blijft op de onbeveiligde versie.');
    if (!httpsWorks) page = plain.final;
  } catch (e) {
    const stappen = e.keten || [];
    if (!httpsWorks) { /* hieronder: de website reageerde niet */ }
    // Hij stuurde wel door naar https, maar daarna ging er iets mis.
    else if (stappen.some((x) => x.location && /^https:/i.test(URL.parse(x.location, x.url)?.href || ''))) add('redirect.ok');
    // Poort 80 dicht is prima als https werkt. Bij een andere fout weten we het niet en oordelen we niet.
    else if (!stappen.length && (e.message === 'timeout' || ['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH'].includes(e.code))) add('redirect.ok', 'De onbeveiligde versie is helemaal niet bereikbaar.');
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
      if (!page) throw new Error('De website reageerde niet.');
    }
  }
  if (!page) throw new Error('De website reageerde niet.');
  const reden = geenEchtePagina(page.status, page.headers, page.body || '');
  if (reden) throw new UserError(reden);
  const h = page.headers;
  const onHttps = page.url.startsWith('https:');

  if (onHttps) {
    const hsts = String(h['strict-transport-security'] || '');
    if (!hsts) add('hsts.ontbreekt');
    else {
      const age = parseInt((hsts.match(/max-age=(\d+)/i) || [])[1] || '0', 10);
      add(age < 15552000 ? 'hsts.kort' : 'hsts.ok', `max-age=${age}`);
    }
  }
  const csp = String(h['content-security-policy'] || '');
  add(csp ? 'header.csp.ok' : 'header.csp');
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
  onStep('E-mail en domein controleren');
  const domain = baseDomain(host);
  const { spfTxt, dmarcTxt, dnssec, caa } = await domeinGegevens(domain);
  if (spfTxt) {
    const spf = spfTxt.find((t) => /^v=spf1/i.test(t));
    add(spf ? 'mail.spf.ok' : 'mail.spf', spf || null);
  }
  const dmarc = dmarcTxt?.find((t) => /^v=dmarc1/i.test(t));
  if (!dmarcTxt || !spfTxt) { /* DNS niet bereikbaar: niets oordelen */ }
  else if (!dmarc) add('mail.dmarc');
  else {
    const p = (dmarc.match(/;\s*p=(\w+)/i) || [])[1]?.toLowerCase();
    add(p === 'none' || !p ? 'mail.dmarc-zwak' : 'mail.dmarc.ok', dmarc);
  }
  if (dnssec != null) add(dnssec ? 'dns.dnssec.ok' : 'dns.dnssec');
  if (caa) {
    // Het record op het hoofddomein telt alleen zeker mee voor het hoofddomein en www.
    const mist = [domain, `www.${domain}`].includes(host) ? caaMist(caa, meta.platform.cms) : null;
    if (mist) add('dns.caa.mist', `Nu toegestaan: ${mist.nu.join(', ') || 'niemand'}. Ontbreekt: ${mist.mist.join(', ')}.`);
    else add(caa.length ? 'dns.caa.ok' : 'dns.caa');
  }

  // 5. Met en zonder www: werkt de andere variant ook, en stuurt die door naar hetzelfde adres?
  const alt = wwwVariant(host);
  if (httpsWorks && onHttps && alt) {
    onStep('Adres met en zonder www vergelijken');
    let altAddrs = null;
    try { altAddrs = await resolvePublic(alt); } catch { /* bestaat niet: geen oordeel */ }
    if (altAddrs) {
      const altTls = await tlsProbe(alt, altAddrs);
      let eindHost = null;
      try {
        const r = await fetchFollow(`${altTls.ok ? 'https' : 'http'}://${alt}/`, { maxBody: 50000, timeout: 8000 });
        eindHost = new URL(r.final.url).hostname;
      } catch { /* niet te laden */ }
      const o = oordeelWww({ host, alt, altTls, eindHost, hoofdHost: new URL(page.url).hostname });
      if (o) add(o[0], o[1]);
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
    } catch { /* niet te lezen: geen oordeel */ }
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
  const { results, meta } = await verzamelBasis(host, opties);
  return maakRapport(results, meta);
}
