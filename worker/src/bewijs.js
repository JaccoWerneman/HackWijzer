// Bewijs dat een website van de klant is: een TXT-record, een bestand of een regel in de homepage.
// Zonder geldig bewijs draait de volledige check nooit. Vlak voor elke check kijken we opnieuw.
import { baseDomain, txt, wwwVariant } from './scan.js';
import { requestOnce } from './http.js';

export const BESTAND = '/.well-known/hackwijzer.txt';

// Volgt alleen doorverwijzingen tussen de versie met en zonder www. Anders kan een open
// doorverwijzing op andermans site als bewijs dienen.
async function haal(host, pad) {
  const eigen = new Set([host, wwwVariant(host)].filter(Boolean));
  let url = `https://${host}${pad}`;
  for (let i = 0; i < 4; i++) {
    const r = await requestOnce(url, { timeout: 8000, maxBody: 400000 });
    if (r.status >= 300 && r.status < 400 && r.headers.location) {
      const n = new URL(r.headers.location, url);
      if (!eigen.has(n.hostname) || !['http:', 'https:'].includes(n.protocol)) return null;
      url = n.toString();
      continue;
    }
    return r;
  }
  return null;
}

/** Staat de code als meta-tag in de <head>? Alleen daar, want in de tekst kunnen bezoekers soms zelf iets plaatsen. */
export function codeInHead(html, code) {
  const schoon = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '');
  const eind = schoon.search(/<\/head\s*>|<body\b/i);
  const head = eind >= 0 ? schoon.slice(0, eind) : '';
  return (head.match(/<meta\b[^>]*>/gi) || []).some((t) =>
    /name=["']?hackwijzer-bewijs["'\s/>]/i.test(t) && (t.match(/content=["']([^"']*)["']/i) || [])[1]?.trim() === code);
}

/** { ok, methode } of { ok: false, onzeker, melding }. onzeker = door een storing konden we niet goed kijken. */
export async function controleerBewijs(host, code) {
  if (!/^hw-[a-z0-9]{20,}$/.test(code || '')) return { ok: false, onzeker: false, melding: 'De code ontbreekt.' };
  let onzeker = false;

  const dns = await txt(`_hackwijzer.${baseDomain(host)}`, { nxIsEmpty: true });
  if (dns === null) onzeker = true;
  else if (dns.some((t) => t.trim() === code)) return { ok: true, methode: 'dns' };

  try {
    const r = await haal(host, BESTAND);
    if (r?.status === 200 && r.body.trim() === code) return { ok: true, methode: 'bestand' };
  } catch { onzeker = true; }

  try {
    const r = await haal(host, '/');
    if (r?.status === 200 && codeInHead(r.body, code)) return { ok: true, methode: 'meta' };
  } catch { onzeker = true; }

  return {
    ok: false, onzeker,
    melding: onzeker
      ? 'We konden je website of je DNS niet goed bereiken. Probeer het over een paar minuten opnieuw.'
      : 'We vonden de code nog niet. Een DNS-wijziging kan een paar uur duren. Een bestand of regel in je homepage werkt meestal direct.',
  };
}
