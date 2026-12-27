// Welke versie van een plugin, thema, WordPress of script draait er nu op een site? Voor de bewaking.
import { leesVersie, vindScripts } from './diep.js';
import { fetchFollow } from './http.js';
import { detectSoftware, wwwVariant } from './scan.js';

async function pagina(host, pad, maxBody) {
  const r = await fetchFollow(`https://${host}${pad}`, { timeout: 8000, maxBody });
  const eind = new URL(r.final.url);
  return r.final.status === 200 && [host, wwwVariant(host)].includes(eind.hostname) ? r.final : null;
}

/** Welke versie draait er nu? De klant kan sinds de laatste check al hebben bijgewerkt. null = niet te zien. */
export async function versieNu(host, o) {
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
