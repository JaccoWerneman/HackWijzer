// Hackalarm: lijkt de voorpagina ineens op die van een gehackte site?
// We vergelijken steeds met hoe de site eruitzag toen de bewaking begon. Dit bestand oordeelt alleen;
// opslaan en mailen gebeurt in bewaking.js.
import { fetchFollow } from './http.js';
import { tags, zonderScripts } from './html.js';
import { vindScripts } from './onderdelen.js';
import { baseDomain, hoofddomein } from './safety.js';

// Bij deze diensten kan iedereen iets neerzetten. Daar telt het hele adres, niet alleen de hoofdnaam.
const GEDEELD = /(^|\.)(cloudfront\.net|amazonaws\.com|googleapis\.com|azureedge\.net|windows\.net|vercel\.app|netlify\.app|pages\.dev|workers\.dev|github\.io|web\.app|b-cdn\.net|r2\.dev)$/;
// Bekende diensten die ondernemers vaak zelf toevoegen. Een nieuwe staat wel in de volgende controle, maar is geen alarm.
const BEKEND = new Set(['googletagmanager.com', 'google-analytics.com', 'google.com', 'google.nl', 'gstatic.com', 'googleadservices.com', 'googlesyndication.com', 'doubleclick.net', 'youtube.com', 'facebook.net', 'facebook.com', 'instagram.com', 'linkedin.com', 'licdn.com', 'pinimg.com', 'tiktok.com', 'vimeo.com', 'cloudflare.com', 'cloudflareinsights.com', 'hotjar.com', 'clarity.ms', 'bing.com', 'shopify.com', 'shop.app', 'shopifycloud.com', 'klaviyo.com', 'mailchimp.com', 'list-manage.com', 'trustpilot.com', 'kiyoh.com', 'webwinkelkeur.nl', 'mollie.com', 'stripe.com', 'stripe.network', 'paypal.com', 'cookiebot.com', 'cookiebot.eu', 'usercentrics.eu', 'cookieyes.com', 'hcaptcha.com', 'hs-scripts.com', 'hubspot.com', 'tawk.to', 'wp.com', 'wixstatic.com', 'parastorage.com', 'squarespace.com', 'typekit.net', 'calendly.com']);

/** cdn.dienst.nl en www.dienst.nl tellen als één partij. */
export function hoofdnaam(host) {
  if (GEDEELD.test(host)) return host;
  return hoofddomein(host);
}
const verwant = (a, b) => hoofdnaam(baseDomain(a)) === hoofdnaam(baseDomain(b));

const WOORDEN = {
  gokken: ['slot gacor', 'situs slot', 'slot online', 'slot deposit', 'judi online', 'judi bola', 'agen judi', 'bandar judi', 'togel', 'online casino', 'casino online', 'casino zonder cruks', 'casino bonus', 'poker online', 'free spins', 'sportsbook', 'gokkasten', 'goksites'],
  medicijnen: ['viagra', 'cialis', 'levitra', 'kamagra', 'sildenafil', 'tadalafil', 'xanax', 'tramadol', 'online pharmacy', 'canadian pharmacy'],
  namaakproducten: ['replica watches', 'replica rolex', 'replica horloges', 'replica handbags', 'replica bags', 'cheap jerseys', 'louis vuitton outlet', 'ray ban outlet', 'michael kors outlet'],
};
const ZOEK = Object.entries(WOORDEN).map(([soort, l]) => [soort, l.map((w) => [w, new RegExp(`(?<![a-z])${w}(?![a-z])`)])]);

/** Wat we van een pagina onthouden: waar je uitkomt, welke partijen scripts leveren en welke spamwoorden erin staan. */
export function sporen(html, url) {
  // Ook verborgen tekst en links tellen mee, want daar staat spam meestal. Scripts en opmaak niet.
  const tekst = zonderScripts(html).toLowerCase().replace(/&nbsp;|[-_+\s]+/g, ' ');
  const woorden = {};
  for (const [soort, l] of ZOEK) woorden[soort] = l.filter(([, re]) => re.test(tekst)).map(([w]) => w);
  let eind = new URL(url).hostname;
  let meta = null;
  for (const { naam, a } of tags(html)) {
    if (naam !== 'meta' || a['http-equiv']?.trim().toLowerCase() !== 'refresh') continue;
    meta = (a.content || '').slice(0, 2000).match(/url=\s*['"]?([^"'\s>]+)/i)?.[1];
    break;
  }
  if (meta) { try { eind = new URL(meta, url).hostname; } catch { /* geen geldig adres */ } }
  return {
    eind, woorden,
    scripts: [...new Set(vindScripts(html, url).partijen.map(hoofdnaam))].sort(),
    japans: (tekst.match(/[\u3040-\u30ff]/g) || []).length > 40,
    verstopt: /eval\s*\(\s*atob\s*\(|document\.write\s*\(\s*unescape\s*\(/i.test(html),
  };
}

/** Wat is er vreemd vergeleken met het begin? Geeft een lijst { sleutel, titel, detail }. */
export function beoordeel(host, basis, nu) {
  const uit = [];
  const meld = (sleutel, titel, detail) => uit.push({ sleutel, titel, detail });
  if (!verwant(nu.eind, host) && !(basis.eind && verwant(nu.eind, basis.eind))) {
    // We staan op een andere site; de rest van de pagina zegt dan niets over die van de klant.
    meld(`doorverwijzing:${hoofdnaam(baseDomain(nu.eind))}`, 'Je site stuurt bezoekers naar een andere website', { wat: 'doorverwijzing', naam: nu.eind });
    return uit;
  }
  for (const [soort, l] of Object.entries(nu.woorden)) {
    const nieuw = l.filter((w) => !basis.woorden?.[soort]?.includes(w));
    if (nieuw.length >= 2) meld(`woorden:${soort}`, `Er staat reclame voor ${soort} in je site`, { wat: 'woorden', naam: soort, woorden: nieuw.slice(0, 5) });
  }
  if (nu.japans && !basis.japans) meld('japans', 'Er staat ineens Japanse tekst in je site', { wat: 'japans' });
  if (nu.verstopt && !basis.verstopt) meld('verstopt', 'Er staat verstopte code in je site', { wat: 'verstopt' });
  for (const s of nu.scripts) {
    if (basis.scripts?.includes(s) || BEKEND.has(s) || verwant(s, host)) continue;
    meld(`script:${s}`, `Je site laadt een nieuw script van ${s}`, { wat: 'script', naam: s });
  }
  return uit;
}

/**
 * De voorpagina, bezocht alsof je op een zoekresultaat klikte: veel hacks laten zich alleen dan zien.
 * We doen ons niet voor als Google zelf. null = niet te lezen, dus geen oordeel.
 */
export async function leesSporen(host) {
  try {
    const { final: r } = await fetchFollow(`https://${host}/`, { timeout: 12000, headers: { Referer: 'https://www.google.com/' } });
    const weg = !verwant(new URL(r.url).hostname, host);
    if (r.status !== 200 && !weg) return null;
    return sporen(r.status === 200 ? r.body : '', r.url);
  } catch { return null; }
}

/**
 * Staat de site bij Google als gevaarlijk te boek? Via Web Risk, want de gratis Safe Browsing-dienst mag niet
 * commercieel worden gebruikt. Zonder WEBRISK_KEY slaan we dit over. null = weten we niet.
 */
export async function googleOordeel(host) {
  if (!process.env.WEBRISK_KEY) return null;
  const q = new URLSearchParams([...['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'].map((t) => ['threatTypes', t]), ['uri', `https://${host}/`]]);
  try {
    const r = await fetch(`https://webrisk.googleapis.com/v1/uris:search?${q}`, { headers: { 'x-goog-api-key': process.env.WEBRISK_KEY }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) { console.error('web risk:', r.status, (await r.json().catch(() => null))?.error?.message?.slice(0, 200) || ''); return null; }
    return { soorten: (await r.json()).threat?.threatTypes || [] };
  } catch { return null; }
}
