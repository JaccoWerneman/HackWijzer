// De volledige check. Draait alleen na bewijs van eigendom (bewijs.js).
// Ook hier: alleen lezen. We loggen nergens in, raden geen wachtwoorden, versturen geen formulieren
// en bewaren nooit de inhoud van een gevonden bestand.
import { randomBytes } from 'node:crypto';
import { baseDomain, cmpVersion, latestWordPress, maakRapport, resolver, txt, verzamelBasis, wwwVariant } from './scan.js';
import { fetchFollow, requestOnce } from './http.js';
import { jsLekken, lekId, wpCoreLekken, wpLekken, wpWinkel } from './lekken.js';

const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
const PAUZE = Number(process.env.SCAN_PAUZE_MS ?? 120);

async function perStuk(lijst, tegelijk, fn) {
  const uit = new Array(lijst.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(tegelijk, lijst.length) }, async () => {
    while (i < lijst.length) { const n = i++; uit[n] = await fn(lijst[n]); }
  }));
  return uit;
}

/* ---------- Platform ---------- */

const NAAM = (lijst, tekst) => lijst.find(([re]) => re.test(tekst))?.[1] || null;
const DNS_PARTIJ = [
  [/transip/i, 'TransIP'], [/cloudflare/i, 'Cloudflare'], [/hostnet/i, 'Hostnet'], [/strato|rzone/i, 'STRATO'], [/antagonist|webhostingserver/i, 'Antagonist'],
  [/vimexx|zxcs/i, 'Vimexx'], [/mijndomein|metaregistrar/i, 'Mijndomein'], [/mijn\.host/i, 'mijn.host'], [/hostinger|dns-parking/i, 'Hostinger'], [/one\.com/i, 'one.com'],
  [/domaincontrol/i, 'GoDaddy'], [/wixdns/i, 'Wix'], [/squarespace/i, 'Squarespace'], [/awsdns/i, 'Amazon Route 53'], [/vercel-dns/i, 'Vercel'], [/versio/i, 'Versio'], [/argeweb/i, 'Argeweb'],
];
const MAIL_PARTIJ = [
  [/google|googlemail/i, 'Google Workspace'], [/outlook\.com|microsoft/i, 'Microsoft 365'], [/transip/i, 'TransIP'], [/hostnet/i, 'Hostnet'], [/rzone|strato/i, 'STRATO'],
  [/zoho/i, 'Zoho'], [/protonmail/i, 'Proton'], [/mx\.cloudflare/i, 'Cloudflare Email Routing'], [/antagonist|webhostingserver/i, 'Antagonist'], [/one\.com/i, 'one.com'], [/hostinger/i, 'Hostinger'],
];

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

/* ---------- Onderdelen uit de pagina's ---------- */

export function vindWpOnderdelen(html) {
  const uit = new Map();
  const re = /\/wp-content\/(plugins|themes)\/([a-z0-9][a-z0-9._-]{0,80})\/([^"'\s<>)]*)/gi;
  let m;
  while ((m = re.exec(html))) {
    const soort = m[1].toLowerCase() === 'plugins' ? 'plugin' : 'theme';
    const slug = m[2].toLowerCase();
    if (!uit.has(`${soort}/${slug}`)) uit.set(`${soort}/${slug}`, { soort, slug });
  }
  return [...uit.values()];
}

/** Versie uit de readme.txt van een plugin of de style.css van een thema. */
export function leesVersie(soort, tekst) {
  if (isHtml(tekst)) return null;
  return (tekst.match(soort === 'plugin' ? /^\s*Stable tag:\s*v?(\d[\w.]*)/im : /^\s*\*?\s*Version:\s*v?(\d[\w.]*)/im) || [])[1] || null;
}

const REST_PLUGINS = { 'contact-form-7': 'contact-form-7', yoast: 'wordpress-seo', wc: 'woocommerce', elementor: 'elementor', rankmath: 'seo-by-rank-math', wordfence: 'wordfence', 'really-simple-security': 'really-simple-ssl', jetpack: 'jetpack', redirection: 'redirection', litespeed: 'litespeed-cache', complianz: 'complianz-gdpr' };

const JS_NPM = { jquery: 'jquery', bootstrap: 'bootstrap', angular: 'angular', angularjs: 'angular', lodash: 'lodash', moment: 'moment', vue: 'vue', dompurify: 'dompurify', handlebars: 'handlebars', swiper: 'swiper', axios: 'axios', 'jquery-ui': 'jquery-ui', select2: 'select2', underscore: 'underscore' };

export function vindScripts(html, basis) {
  const libs = new Map();
  const partijen = new Set();
  for (const m of html.matchAll(/<script\b[^>]*\ssrc=["']([^"']+)["']/gi)) {
    let u;
    try { u = new URL(m[1], basis); } catch { continue; }
    if (baseDomain(u.hostname) !== baseDomain(new URL(basis).hostname)) partijen.add(u.hostname);
    const pad = decodeURIComponent(u.pathname.replace(/%(?![0-9a-f]{2})/gi, '%25')).toLowerCase();
    const l = pad.match(/(?:^|\/)([a-z][a-z0-9-]*?)(?:\.js)?(?:@|\/|-|\.)v?(\d+\.\d+\.\d+)(?=[/.]|$)/);
    if (l && JS_NPM[l[1]]) libs.set(JS_NPM[l[1]], l[2]);
  }
  return { libs: [...libs].map(([naam, versie]) => ({ naam, versie })), partijen: [...partijen].sort() };
}

function interneLinks(html, origin, max = 4) {
  const uit = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\shref=["']([^"'#]+)["']/gi)) {
    let u;
    try { u = new URL(m[1], origin); } catch { continue; }
    // Nooit adressen met een vraagteken of een actie erin: een bezoek mag niets veranderen.
    if (u.origin !== origin || u.search || u.pathname === '/' || /\.(pdf|jpe?g|png|zip|docx?|xlsx?)$/i.test(u.pathname)) continue;
    if (/log-?out|uitloggen|delete|verwijder|cart|winkelwagen|checkout|afrekenen/i.test(u.pathname)) continue;
    uit.add(origin + u.pathname);
    if (uit.size >= max) break;
  }
  return [...uit];
}

/* ---------- Openstaande bestanden ---------- */

const isHtml = (b) => /<(!doctype|html|head|body)\b/i.test(b.slice(0, 2000));
const ENV = (b) => !isHtml(b) && /^\s*(export\s+)?[A-Z][A-Z0-9_]{2,}\s*=/m.test(b);
const PHPCONF = (b) => /<\?php/i.test(b) && /DB_(PASSWORD|NAME)|\$(db|password)/i.test(b);
const SQL = (b) => !isHtml(b) && /(create table|insert into|-- mysql dump|-- mariadb dump|postgresql database dump)/i.test(b);
const ARCHIEF = (b) => /^PK\u0003\u0004/.test(b) || b.charCodeAt(0) === 0x1f;

export function bestandslijst(host) {
  const d = baseDomain(host);
  const kaal = d.split('.')[0];
  return [
    ['/.env', 'bestand.geheim', ENV], ['/.env.local', 'bestand.geheim', ENV], ['/.env.production', 'bestand.geheim', ENV],
    ...['.bak', '.old', '.save', '~', '.txt'].map((x) => [`/wp-config.php${x}`, 'bestand.geheim', PHPCONF]),
    ['/.htpasswd', 'bestand.geheim', (b) => !isHtml(b) && /^[^\s:]+:(\$|\{SHA\}|[./0-9A-Za-z]{13}$)/m.test(b)],
    ...['backup', 'site', 'www', d, kaal].flatMap((n) => [[`/${n}.zip`, 'bestand.backup', ARCHIEF], [`/${n}.tar.gz`, 'bestand.backup', ARCHIEF]]),
    ...['backup', 'dump', 'database', kaal].map((n) => [`/${n}.sql`, 'bestand.backup', SQL]),
    ['/.git/HEAD', 'bestand.broncode', (b) => /^ref: refs\/|^[0-9a-f]{40}\s*$/.test(b)],
    ['/.svn/entries', 'bestand.broncode', (b) => !isHtml(b) && /^\d+\s*\n/.test(b)],
    ...['/phpinfo.php', '/info.php', '/test.php'].map((p) => [p, 'bestand.info', (b) => /<title>[^<]*phpinfo\(\)/i.test(b) || /PHP Version <\/td>|class="p">PHP Version/i.test(b)]),
    ['/wp-content/debug.log', 'bestand.info', (b) => !isHtml(b) && /PHP (Notice|Warning|Fatal|Deprecated|Parse)/.test(b)],
    ['/error_log', 'bestand.info', (b) => !isHtml(b) && /PHP (Notice|Warning|Fatal|Deprecated|Parse)/.test(b)],
    ['/server-status', 'bestand.info', (b) => /Apache Server Status/i.test(b)],
    ['/wp-content/uploads/', 'bestand.maplijst', (b) => /<title>Index of \//i.test(b)],
    ['/uploads/', 'bestand.maplijst', (b) => /<title>Index of \//i.test(b)],
    ['/backup/', 'bestand.maplijst', (b) => /<title>Index of \//i.test(b)],
    ['/adminer.php', 'toegang.database', (b) => /adminer/i.test(b) && /<input[^>]+password/i.test(b)],
    ['/phpmyadmin/', 'toegang.database', (b) => /phpmyadmin/i.test(b) && /pma_password|<input[^>]+password/i.test(b)],
  ];
}

/* ---------- Mail ---------- */

const DKIM = ['google', 'selector1', 'selector2', 'default', 'dkim', 'mail', 'k1', 'k2', 'k3', 's1', 's2', 'transip-a', 'transip-b', 'transip-c', 'mandrill', 'resend', 'zoho', 'protonmail', 'fm1', 'fm2', 'mxvault', 'x', 'smtp', 'cf2024-1', 'hostinger-a', 'hostinger1', 'strato-dkim-0002', 'key1', 'sig1', 'email'];

export async function telSpf(record, haalTxt, gezien = new Set()) {
  let n = 0;
  for (const deel of record.split(/\s+/).slice(1)) {
    const d = deel.replace(/^[+?~-]/, '').toLowerCase();
    const inc = d.match(/^(?:include:|redirect=)(.+)$/);
    if (inc) {
      n++;
      if (gezien.has(inc[1]) || gezien.size > 25 || inc[1].includes('%')) continue;
      gezien.add(inc[1]);
      const sub = (await haalTxt(inc[1]))?.find((t) => /^v=spf1/i.test(t));
      if (sub) n += await telSpf(sub, haalTxt, gezien);
    } else if (/^(a|mx|ptr)([:/]|$)|^exists:/.test(d)) n++;
  }
  return n;
}

/* ---------- Subdomeinen en lijkende namen ---------- */

const TESTNAMEN = ['test', 'staging', 'dev', 'acc', 'acceptatie', 'beta', 'demo', 'oud', 'old', 'nieuw', 'new', 'backup', 'temp', 'tijdelijk', 'preview', 'wp', 'website'];
const OVERIG = ['shop', 'blog', 'portal', 'app', 'mijn', 'docs', 'help', 'status', 'mail', 'webmail', 'cloud', 'intranet'];

async function vraag(type, naam) {
  try { return await resolver.resolve(naam, type); } catch (e) { return ['ENOTFOUND', 'ENODATA'].includes(e.code) ? [] : null; }
}

async function bestaat(naam) {
  const a = await vraag('A', naam);
  if (a?.length) return true;
  const b = await vraag('AAAA', naam);
  return Boolean(b?.length);
}

export function lijkendeNamen(domein) {
  const punt = domein.indexOf('.');
  const naam = domein.slice(0, punt), tld = domein.slice(punt + 1);
  const uit = new Set();
  for (const t of ['nl', 'com', 'be', 'eu', 'net', 'org', 'shop', 'online', 'info', 'store']) uit.add(`${naam}.${t}`);
  for (const v of [`${naam}-nl`, `mijn${naam}`, `mijn-${naam}`, `${naam}-betaling`, `${naam}-factuur`, `www${naam}`]) uit.add(`${v}.${tld}`);
  if (naam.includes('-')) uit.add(`${naam.replace(/-/g, '')}.${tld}`);
  // Korte namen slaan we over: daar bestaat bijna elke tikfout als echt bedrijf.
  if (naam.length >= 6) {
    for (let i = 1; i < naam.length && uit.size < 60; i++) {
      uit.add(`${naam.slice(0, i)}${naam.slice(i + 1)}.${tld}`);
      if (i < naam.length - 1) uit.add(`${naam.slice(0, i)}${naam[i + 1]}${naam[i]}${naam.slice(i + 2)}.${tld}`);
    }
    for (const [a, b] of [['o', '0'], ['l', '1'], ['i', 'l'], ['m', 'rn'], ['ij', 'y']]) if (naam.includes(a)) uit.add(`${naam.replace(a, b)}.${tld}`);
  }
  uit.delete(domein);
  return [...uit].filter((d) => /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.[a-z.]+$/.test(d)).slice(0, 60);
}

/* ---------- Vergelijken met de vorige check ---------- */

const zet = (l) => new Set(l || []);
export function wijzigingen(oud, nieuw) {
  if (!oud?.findings) return null;
  const kern = (r) => new Map(r.findings.filter((f) => !f.ok && f.ernst !== 'info').map((f) => [f.sleutel, f.titel]));
  const a = kern(oud), b = kern(nieuw);
  // Wat we deze keer niet konden controleren, telt niet als opgelost.
  const gemist = zet(nieuw.meta.niet_gecontroleerd?.flatMap((n) => n.groepen || []));
  const groepVan = new Map(oud.findings.map((f) => [f.sleutel, f.groep]));
  const v = oud.meta.vingerafdruk, n = nieuw.meta.vingerafdruk;
  const erbij = (k) => (v?.[k] && n?.[k] ? n[k].filter((x) => !zet(v[k]).has(x)) : []);
  const weg = (k) => (v?.[k] && n?.[k] ? v[k].filter((x) => !zet(n[k]).has(x)) : []);
  return {
    sinds: oud.meta.gescand_op, cijfer_was: oud.cijfer, punten_was: oud.punten,
    nieuw: [...b].filter(([k]) => !a.has(k)).map(([sleutel, titel]) => ({ sleutel, titel })),
    opgelost: [...a].filter(([k]) => !b.has(k) && !gemist.has(groepVan.get(k))).map(([sleutel, titel]) => ({ sleutel, titel })),
    scripts_erbij: erbij('scripts'), plugins_erbij: erbij('plugins'), subdomeinen_erbij: erbij('subdomeinen'),
    mail_gewijzigd: erbij('mx').length + weg('mx').length > 0, dns_gewijzigd: erbij('ns').length + weg('ns').length > 0,
  };
}

/* ---------- De check zelf ---------- */

export async function runDeepScan(host, { onStep = () => {}, vorige = null } = {}) {
  const { results, meta, page } = await verzamelBasis(host, { onStep });
  const add = (sleutel, detail = null, data = null) => results.push({ sleutel, detail, ...(data ? { data } : {}) });
  const gemist = [];
  const lekIds = []; // alles wat we vonden; de bewaking meldt later alleen wat hier niet in staat
  const onthoud = (o, l) => lekIds.push(...l.map((x) => lekId(o, x)));
  meta.soort = 'volledig';
  const domein = baseDomain(host);

  // Stuurt de site door naar een ander domein, dan blijven we op het domein dat bewezen is.
  const eigen = [host, wwwVariant(host)].filter(Boolean);
  const eind = new URL(page.url);
  const origin = eigen.includes(eind.hostname) ? eind.origin : `${eind.protocol === 'http:' ? 'http' : 'https'}://${host}`;
  const opEigenDomein = eigen.includes(eind.hostname);
  let mislukt = 0;
  const haal = async (pad, opties = {}) => {
    await wacht(PAUZE);
    try { return await requestOnce(origin + pad, { timeout: 7000, maxBody: 300000, ...opties }); } catch { mislukt++; return null; }
  };

  // 1. Een paar pagina's lezen
  onStep('Een paar pagina’s van je site lezen');
  let html = opEigenDomein ? page.body || '' : '';
  const paginas = [];
  for (const l of interneLinks(html, origin)) {
    const r = await haal(new URL(l).pathname);
    if (r?.status === 200 && /html/i.test(String(r.headers['content-type'] || ''))) { paginas.push(r.body); html += '\n' + r.body; }
  }
  const platform = herkenPlatform(page.headers, html);
  const { libs, partijen } = vindScripts(html, origin + '/');
  meta.externe_scripts = partijen;

  if (/<form\b[^>]*\saction=["']http:\/\//i.test(html)) add('formulier.onveilig', 'Een formulier op je site verstuurt naar een adres dat met http:// begint.');

  // 2. Plugins, thema en WordPress zelf
  const onderdelen = platform.cms === 'wordpress' ? vindWpOnderdelen(html) : [];
  if (platform.cms === 'wordpress') {
    onStep('Plugins en thema vergelijken met bekende lekken');
    const rest = await haal('/wp-json/', { maxBody: 1_500_000 });
    try {
      for (const ns of JSON.parse(rest.body).namespaces || []) {
        const slug = REST_PLUGINS[String(ns).split('/')[0]];
        if (slug && !onderdelen.some((o) => o.slug === slug)) onderdelen.push({ soort: 'plugin', slug });
      }
    } catch { /* REST-API dicht of geen JSON */ }

    let bronWeg = false;
    const lek = [], dicht = [], gestopt = [], oud = [];
    for (const o of onderdelen.slice(0, 30)) {
      const bestand = await haal(`/wp-content/${o.soort}s/${o.slug}/${o.soort === 'plugin' ? 'readme.txt' : 'style.css'}`);
      if (bestand?.status === 200) o.versie = leesVersie(o.soort, bestand.body);
      if (o.soort === 'plugin') {
        const w = await wpWinkel(o.slug);
        if (w === null) bronWeg = true;
        else if (w.bekend) {
          o.naam = w.naam; o.nieuwste = w.versie;
          if (w.gesloten || w.oud) gestopt.push({ ...o, reden: w.gesloten ? 'uit de WordPress-winkel gehaald' : 'ruim twee jaar geen update' });
          else if (o.versie && w.versie && cmpVersion(o.versie, w.versie) < 0) oud.push(o);
        }
      }
      if (!o.versie) continue;
      const l = await wpLekken(o.soort, o.slug, o.versie);
      if (l === null) { bronWeg = true; continue; }
      onthoud(o, l);
      const open = l.filter((x) => x.onopgelost), fix = l.filter((x) => !x.onopgelost);
      if (fix.length) lek.push({ ...o, lekken: fix.slice(0, 5) });
      if (open.length) dicht.push({ ...o, lekken: open.slice(0, 5) });
    }
    const wp = meta.software?.find((s) => s.naam === 'WordPress');
    if (wp?.versie) {
      const l = await wpCoreLekken(wp.versie);
      if (l) onthoud({ soort: 'core', slug: 'wordpress' }, l);
      if (l === null) bronWeg = true;
      else if (l.length) lek.unshift({ soort: 'core', slug: 'wordpress', naam: 'WordPress', versie: wp.versie, nieuwste: await latestWordPress(), lekken: l.slice(0, 5) });
    }
    const tekst = (l) => l.map((o) => `${o.naam || o.slug}${o.versie ? ' ' + o.versie : ''}`).join(', ');
    const metLek = zet([...lek, ...dicht].map((o) => o.slug));
    const alleenOud = oud.filter((o) => !metLek.has(o.slug));
    if (lek.length) add('plugins.lek', tekst(lek), lek);
    if (dicht.length) add('plugins.geen-oplossing', tekst(dicht), dicht);
    if (gestopt.length) add('plugins.gestopt', gestopt.map((o) => `${o.naam || o.slug} (${o.reden})`).join(', '), gestopt);
    if (alleenOud.length) add('plugins.verouderd', alleenOud.map((o) => `${o.naam || o.slug}: ${o.versie} → ${o.nieuwste}`).join(', '), alleenOud);
    const zonder = onderdelen.filter((o) => !o.versie);
    if (bronWeg) gemist.push({ wat: 'Een deel van de plugins kon niet worden vergeleken met de lijst van bekende lekken.', groepen: ['plugins'] });
    else if (!lek.length && !dicht.length && onderdelen.some((o) => o.versie)) add('plugins.ok', tekst(onderdelen.filter((o) => o.versie)));
    if (zonder.length) gemist.push({ wat: `Van deze onderdelen was de versie niet te zien: ${zonder.map((o) => o.slug).join(', ')}.` });
  }

  // 3. Scriptbibliotheken. Oude jQuery telt al mee bij 'verouderde software'.
  onStep('Scripts vergelijken met bekende lekken');
  const jsLek = [];
  const teToetsen = libs.filter((x) => !(x.naam === 'jquery' && cmpVersion(x.versie, '3.5.0') < 0));
  for (const l of teToetsen) {
    const r = await jsLekken(l.naam, l.versie);
    if (r === null) { gemist.push({ wat: `De scriptbibliotheek ${l.naam} kon niet worden gecontroleerd.`, groepen: ['plugins'] }); continue; }
    onthoud({ soort: 'script', slug: l.naam }, r);
    if (r.length) jsLek.push({ soort: 'script', slug: l.naam, naam: l.naam, versie: l.versie, lekken: r.slice(0, 5) });
  }
  if (jsLek.length) add('js.lek', jsLek.map((l) => `${l.naam} ${l.versie}`).join(', '), jsLek);

  // 4. Bestanden die openstaan. We herkennen ze aan de inhoud, niet aan de statuscode.
  onStep('Zoeken naar bestanden die openstaan');
  const gevonden = new Map();
  let geprobeerd = 0;
  mislukt = 0;
  for (const [pad, sleutel, klopt] of bestandslijst(host)) {
    geprobeerd++;
    const r = await haal(pad);
    if (r?.status === 200 && r.body && klopt(r.body)) gevonden.set(sleutel, [...(gevonden.get(sleutel) || []), pad]);
    if (geprobeerd === 8 && mislukt === 8) break; // de server houdt ons tegen; niet blijven kloppen
  }
  for (const [sleutel, paden] of gevonden) add(sleutel, paden.join(', '));
  if (mislukt > geprobeerd / 3) gemist.push({ wat: 'Je server hield een deel van onze verzoeken tegen. Daardoor is het zoeken naar openstaande bestanden niet volledig.', groepen: ['bestanden', 'toegang'] });
  else if (![...gevonden.keys()].some((k) => k.startsWith('bestand.'))) add('bestand.ok');

  // 5. Inloggen en beheer
  onStep('Inlogpagina’s bekijken');
  let toegang = gevonden.has('toegang.database') || results.some((r) => r.sleutel === 'formulier.onveilig');
  if (platform.cms === 'wordpress') {
    const users = await haal('/wp-json/wp/v2/users');
    try {
      const l = JSON.parse(users.body);
      if (users.status === 200 && Array.isArray(l) && l.some((u) => u.slug)) { add('toegang.namen', `${l.length} ${l.length === 1 ? 'naam' : 'namen'} zichtbaar via /wp-json/wp/v2/users`); toegang = true; }
    } catch { /* afgeschermd */ }
    const x = await haal('/xmlrpc.php');
    if (x && /XML-RPC server accepts POST requests only/i.test(x.body)) { add('toegang.xmlrpc', '/xmlrpc.php'); toegang = true; }
    const reg = await haal('/wp-login.php?action=register');
    if (reg?.status === 200 && /id=["']registerform["']/i.test(reg.body)) { add('toegang.registratie', '/wp-login.php?action=register'); toegang = true; }
    const login = await haal('/wp-login.php');
    if (login?.status === 200 && /id=["']loginform["']/i.test(login.body)) add('toegang.login', '/wp-login.php');
  } else if (platform.cms === 'joomla') {
    const login = await haal('/administrator/');
    if (login?.status === 200 && /<input[^>]+type=["']password/i.test(login.body)) add('toegang.login', '/administrator/');
  }
  if (!toegang) add('toegang.ok');

  // 6. Mail
  onStep('Mailinstellingen volledig nalopen');
  const [mx, ns] = await Promise.all([vraag('MX', domein), vraag('NS', domein)]);
  const mxNamen = mx?.map((m) => m.exchange.toLowerCase()).sort() ?? null;
  const spf = results.find((r) => r.sleutel === 'mail.spf.ok')?.detail;
  if (spf) {
    if (/\s[+?]?all\b/i.test(spf) && !/\s[~-]all\b/i.test(spf)) add('mail.spf-open', spf);
    const n = await telSpf(spf, (d) => txt(d, { nxIsEmpty: true }));
    if (n > 10) add('mail.spf-lang', `${n} verwijzingen, 10 is het maximum.`);
  }
  if (mxNamen?.length) {
    const nep = await txt(`${randomBytes(6).toString('hex')}._domainkey.${domein}`, { nxIsEmpty: true });
    const sel = nep?.length ? [] : (await perStuk(DKIM, 8, async (s) => ((await txt(`${s}._domainkey.${domein}`, { nxIsEmpty: true })) || []).some((t) => /p=[A-Za-z0-9+/]{20,}/.test(t)) && s)).filter(Boolean);
    if (sel.length) add('mail.dkim.ok', `Gevonden: ${sel.join(', ')}.`);
    else if (nep !== null && !nep.length) add('mail.dkim');
  }

  // 7. Subdomeinen: alleen bij een kaal domein of www
  const kaal = domein.split('.').length === 2;
  let subs = null;
  if (kaal) {
    onStep('Zoeken naar vergeten subdomeinen');
    const jokerteken = await bestaat(`${randomBytes(6).toString('hex')}.${domein}`);
    const actief = [];
    const wees = [];
    if (!jokerteken) {
      await perStuk([...TESTNAMEN, ...OVERIG], 6, async (s) => {
        const naam = `${s}.${domein}`;
        const cname = await vraag('CNAME', naam);
        if (await bestaat(naam)) actief.push(naam);
        // ENOTFOUND op het doel zelf: de dienst erachter bestaat niet meer.
        else if (cname?.length) {
          try { await resolver.resolve(cname[0], 'A'); } catch (e) { if (e.code === 'ENOTFOUND') wees.push(`${naam} → ${cname[0]}`); }
        }
      });
      subs = actief.sort();
      const open = [];
      for (const naam of subs.filter((n) => TESTNAMEN.includes(n.slice(0, -domein.length - 1)))) {
        try {
          const r = await fetchFollow(`https://${naam}/`, { timeout: 7000, maxBody: 60000 });
          // Stuurt hij door naar de echte site, dan is er niets aan de hand.
          if (r.final.status === 200 && new URL(r.final.url).hostname === naam && !/<input[^>]+type=["']password/i.test(r.final.body)) open.push(naam);
        } catch { /* niet te openen */ }
      }
      if (wees.length) add('subdomein.wees', wees.join(', '));
      if (open.length) add('subdomein.test', open.join(', '));
      if (!wees.length && !open.length) add('subdomein.ok');
    }

    onStep('Zoeken naar domeinnamen die op de jouwe lijken');
    const eigenNs = zet(ns?.map((n) => n.toLowerCase()));
    const eigenIp = zet(meta.ip);
    const gelijkend = (await perStuk(lijkendeNamen(domein), 8, async (naam) => {
      const a = await vraag('A', naam);
      if (!a?.length) return null;
      if (a.some((ip) => eigenIp.has(ip))) return null; // komt op dezelfde server uit: van de klant zelf
      const m = await vraag('MX', naam);
      const n = await vraag('NS', naam);
      return { naam, mail: Boolean(m?.some((x) => x.exchange && x.exchange !== '.')), zelfde_dns: Boolean(eigenNs.size && n?.length && n.every((x) => eigenNs.has(x.toLowerCase()))) };
    })).filter(Boolean).sort((a, b) => Number(b.mail) - Number(a.mail));
    if (gelijkend.length) add('lijkend.actief', gelijkend.map((g) => `${g.naam}${g.mail ? ' (kan mail versturen en ontvangen)' : ''}`).join(', '), gelijkend.slice(0, 25));
    else add('lijkend.ok');
  }

  meta.platform = { ...platform, dns: NAAM(DNS_PARTIJ, (ns || []).join(' ')), mail: NAAM(MAIL_PARTIJ, (mxNamen || []).join(' ')) };
  meta.onderdelen = onderdelen.map(({ soort, slug, naam, versie, nieuwste }) => ({ soort, slug, naam: naam || null, versie: versie || null, nieuwste: nieuwste || null }));
  meta.scripts_versies = teToetsen;
  meta.lek_ids = lekIds;
  meta.niet_gecontroleerd = gemist;
  meta.vingerafdruk = {
    scripts: partijen, plugins: onderdelen.map((o) => o.slug).sort(), subdomeinen: subs,
    mx: mxNamen, ns: ns?.map((n) => n.toLowerCase()).sort() ?? null,
  };

  const rapport = maakRapport(results, meta);
  rapport.wijzigingen = wijzigingen(vorige, rapport);
  return rapport;
}
