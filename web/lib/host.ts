// Zelfde regels als de worker (worker/src/safety.js): alleen nette, openbare hostnamen.
const HOST_RE = /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))*\.[a-z]{2,63}$/;

const GEEN_ADRES = 'Dit lijkt geen volledig webadres. Vul het in met .nl of .com erachter, bijvoorbeeld jouwbedrijf.nl.';

export function normalizeHost(input: unknown): { host?: string; error?: string } {
  let s = String(input ?? '').trim().toLowerCase();
  if (!s) return { error: 'Vul een webadres in, bijvoorbeeld jouwbedrijf.nl.' };
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(s)) s = 'https://' + s;
  let u: URL;
  try { u = new URL(s); } catch { return { error: GEEN_ADRES }; }
  if (!['http:', 'https:'].includes(u.protocol)) return { error: 'Alleen websites (http of https) kunnen we controleren.' };
  if (u.port && !['80', '443'].includes(u.port)) return { error: 'We controleren alleen websites op de gewone poorten.' };
  const host = u.hostname.replace(/\.$/, '');
  if (/^[\d.]+$/.test(host) || host.includes(':') || host.startsWith('[')) return { error: 'Vul een domeinnaam in, geen IP-adres.' };
  if (!HOST_RE.test(host)) return { error: GEEN_ADRES };
  if (/(^|\.)hackwijzer\.nl$/.test(host)) return { error: 'Onszelf een cijfer geven zou niet eerlijk zijn. Controleer hackwijzer.nl op Internet.nl, een onafhankelijke test.' };
  if (/\.(local|internal|lan|home|corp|localhost|onion)$/.test(host)) return { error: 'Dit adres is niet openbaar bereikbaar.' };
  return { host };
}

/** shop.voorbeeld.nl hoort bij voorbeeld.nl, en shop.voorbeeld.co.uk bij voorbeeld.co.uk. Zelfde regel in worker/src/safety.js. */
export function hoofddomein(host: string) {
  const d = host.split('.');
  return d.slice(d.length > 2 && /^(co|com|org|net|gov|ac)$/.test(d.at(-2)!) && d.at(-1)!.length === 2 ? -3 : -2).join('.');
}
