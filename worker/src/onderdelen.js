// Welke plugins, thema's en scripts zie je in de html van een pagina?
import { baseDomain } from './safety.js';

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
