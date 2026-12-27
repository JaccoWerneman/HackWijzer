// Welke plugins, thema's en scripts zie je in de html van een pagina?
import { tags } from './html.js';
import { baseDomain } from './safety.js';

const MAX = 200; // geen echte site heeft er meer

export function vindWpOnderdelen(html) {
  const uit = new Map();
  const re = /\/wp-content\/(plugins|themes)\/([a-z0-9][a-z0-9._-]{0,80})\/([^"'\s<>)]*)/gi;
  let m;
  while (uit.size < MAX && (m = re.exec(html))) {
    const soort = m[1].toLowerCase() === 'plugins' ? 'plugin' : 'theme';
    const slug = m[2].toLowerCase();
    if (!uit.has(`${soort}/${slug}`)) uit.set(`${soort}/${slug}`, { soort, slug });
  }
  return [...uit.values()];
}

const JS_NPM = { jquery: 'jquery', bootstrap: 'bootstrap', angular: 'angular', angularjs: 'angular', lodash: 'lodash', moment: 'moment', vue: 'vue', dompurify: 'dompurify', handlebars: 'handlebars', swiper: 'swiper', axios: 'axios', 'jquery-ui': 'jquery-ui', select2: 'select2', underscore: 'underscore' };

/** Ook scripts die een ander script op de pagina zet (document.write), want zo verstoppen hackers ze graag. */
function* scriptAdressen(html) {
  for (const t of tags(html)) {
    if (t.naam !== 'script') continue;
    if (t.a.src) yield t.a.src.slice(0, 2000);
    else if (/<script/i.test(t.tekst)) for (const x of tags(t.tekst, { plat: true })) if (x.naam === 'script' && x.a.src) yield x.a.src.replace(/[\\"']/g, '').slice(0, 2000);
  }
}

/** html mag ook een lijst van pagina's zijn. */
export function vindScripts(html, basis) {
  const libs = new Map();
  const partijen = new Set();
  const eigen = baseDomain(new URL(basis).hostname);
  for (const src of [html].flat().flatMap((h) => [...scriptAdressen(h)])) {
    let u;
    try { u = new URL(src, basis); } catch { continue; }
    if (u.hostname && baseDomain(u.hostname) !== eigen && partijen.size < MAX) partijen.add(u.hostname);
    // Een los %-teken of vreemde tekens (%ff) kan decodeURIComponent niet aan. Dan lezen we het pad zoals het er staat.
    let pad = u.pathname;
    try { pad = decodeURIComponent(pad); } catch { /* laat staan */ }
    pad = pad.toLowerCase();
    const l = pad.match(/(?:^|\/)([a-z][a-z0-9-]*?)(?:\.js)?(?:@|\/|-|\.)v?(\d+\.\d+\.\d+)(?=[/.]|$)/);
    if (l && JS_NPM[l[1]]) libs.set(JS_NPM[l[1]], l[2]);
  }
  return { libs: [...libs].map(([naam, versie]) => ({ naam, versie })), partijen: [...partijen].sort() };
}

/**
 * Voorproefje voor het gratis rapport: alleen aantallen, nooit namen of versies. Iedereen kan elke site
 * gratis scannen, dus een lijst met plugins zou vooral een aanvaller helpen.
 */
export function voorproef(cms, html, basis) {
  const delen = cms === 'wordpress' ? vindWpOnderdelen(html) : [];
  return {
    cms,
    plugins: delen.filter((o) => o.soort === 'plugin').length,
    themas: delen.filter((o) => o.soort === 'theme').length,
    partijen: vindScripts(html, basis).partijen.length,
  };
}
