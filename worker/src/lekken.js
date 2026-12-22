// Bekende lekken opzoeken. Alle bronnen zitten in dit bestand, zodat wisselen op één plek kan.
// WordPress: wpvulnerability.net (gratis, zonder sleutel). Scripts: osv.dev (van Google, gratis).
// Elke functie geeft null als de bron niet bereikbaar is: dan oordelen we niet en melden we dat eerlijk.
import { cmpVersion } from './scan.js';

const DAG = 86400e3;
const cache = new Map();

async function json(url, opties = {}) {
  const sleutel = url + (opties.body || '');
  const c = cache.get(sleutel);
  if (c && Date.now() - c.op < DAG / 2) return c.waarde;
  const r = await fetch(url, { ...opties, signal: AbortSignal.timeout(8000) });
  // wordpress.org geeft 404 met een nette foutmelding voor onbekende of gesloten plugins.
  if (!r.ok && r.status !== 404) throw new Error(`${new URL(url).hostname} gaf ${r.status}`);
  const waarde = await r.json();
  if (cache.size > 2000) cache.clear();
  cache.set(sleutel, { op: Date.now(), waarde });
  return waarde;
}

const OPS = {
  lt: (d) => d < 0, le: (d) => d <= 0, gt: (d) => d > 0, ge: (d) => d >= 0, eq: (d) => d === 0, ne: (d) => d !== 0,
};

export function raakt(versie, operator = {}) {
  const { min_operator: mino, min_version: minv, max_operator: maxo, max_version: maxv } = operator;
  if (!OPS[mino] && !OPS[maxo]) return false;
  if (OPS[mino] && !OPS[mino](cmpVersion(versie, String(minv)))) return false;
  if (OPS[maxo] && !OPS[maxo](cmpVersion(versie, String(maxv)))) return false;
  return true;
}

function kort(v) {
  const o = v.operator || {};
  const cve = (v.source || []).find((s) => /^CVE-/i.test(s.id || s.name || ''));
  return {
    titel: String(v.name || 'Lek').slice(0, 200),
    cve: cve ? String(cve.id || cve.name).slice(0, 30) : null,
    score: Number(v.impact?.cvss?.score) || null,
    onopgelost: Number(o.unfixed) === 1,
    // "lt 5.2" betekent: opgelost in 5.2. Bij "le" weten we alleen dat het een latere versie is.
    opgelost_in: o.max_operator === 'lt' ? String(o.max_version) : null,
  };
}

/** Vaste naam voor een lek in een onderdeel, om te weten of de klant het al kent. */
export const lekId = (o, l) => `${o.soort}/${o.slug}:${l.cve || l.titel}`;

const ernstigsteEerst = (a, b) => (b.score || 0) - (a.score || 0);

/** Bij WordPress zelf is de naam van een lek alleen het versienummer; de omschrijving staat bij de bron. */
export function kernLek(v) {
  const tekst = (v.source || []).map((s) => String(s.description || '').replace(/^\[\w+\]\s*/, '').replace(/\s+/g, ' ').trim()).find(Boolean);
  return { ...kort(v), ...(tekst ? { titel: tekst.length > 160 ? `${tekst.slice(0, 157)}...` : tekst } : {}) };
}

/** Lekken voor een WordPress-onderdeel. soort: plugin | theme. */
export async function wpLekken(soort, slug, versie) {
  try {
    const j = await json(`https://www.wpvulnerability.net/${soort}/${encodeURIComponent(slug)}/`);
    if (j.error) return null;
    return (j.data?.vulnerability || []).filter((v) => raakt(versie, v.operator)).map(kort).sort(ernstigsteEerst);
  } catch { return null; }
}

export async function wpCoreLekken(versie) {
  try {
    const j = await json(`https://www.wpvulnerability.net/core/${encodeURIComponent(versie)}/`);
    if (j.error) return null;
    return (j.data?.vulnerability || []).map(kernLek).sort(ernstigsteEerst);
  } catch { return null; }
}

/** Nieuwste versie en onderhoud volgens wordpress.org. null = niet bereikbaar, { bekend: false } = staat er niet. */
export async function wpWinkel(slug) {
  try {
    const j = await json(`https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&slug=${encodeURIComponent(slug)}`);
    if (j.error === 'closed' || j.closed) return { bekend: true, gesloten: true };
    if (j.error || !j.version) return { bekend: false };
    const laatst = new Date(String(j.last_updated).replace(/^(\d{4}-\d{2}-\d{2}).*$/, '$1'));
    return {
      bekend: true, gesloten: false, naam: String(j.name || slug).replace(/&#?\w+;/g, ' ').slice(0, 80), versie: String(j.version),
      oud: Number.isFinite(+laatst) && Date.now() - +laatst > 730 * DAG,
    };
  } catch { return null; }
}

export async function jsLekken(naam, versie) {
  try {
    const j = await json('https://api.osv.dev/v1/query', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ version: versie, package: { name: naam, ecosystem: 'npm' } }),
    });
    return (j.vulns || []).filter((v) => !v.withdrawn).map((v) => {
      const fixes = (v.affected || []).filter((a) => a.package?.name === naam)
        .flatMap((a) => a.ranges || []).flatMap((r) => r.events || []).map((e) => e.fixed)
        .filter((f) => f && cmpVersion(f, versie) > 0).sort(cmpVersion);
      return {
        titel: String(v.summary || v.id).slice(0, 200), cve: (v.aliases || []).find((a) => a.startsWith('CVE-')) || v.id,
        score: null, onopgelost: !fixes.length, opgelost_in: fixes[0] || null,
      };
    });
  } catch { return null; }
}
