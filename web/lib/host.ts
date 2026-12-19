// Zelfde regels als de worker (worker/src/safety.js): alleen nette, openbare hostnamen.
const HOST_RE = /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))*\.[a-z]{2,63}$/;

export function normalizeHost(input: unknown): { host?: string; error?: string } {
  let s = String(input ?? '').trim().toLowerCase();
  if (!s) return { error: 'Vul een webadres in, bijvoorbeeld jouwbedrijf.nl.' };
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(s)) s = 'https://' + s;
  let u: URL;
  try { u = new URL(s); } catch { return { error: 'Dit lijkt geen geldig webadres.' }; }
  if (!['http:', 'https:'].includes(u.protocol)) return { error: 'Alleen websites (http of https) kunnen we controleren.' };
  if (u.port && !['80', '443'].includes(u.port)) return { error: 'We controleren alleen websites op de gewone poorten.' };
  const host = u.hostname.replace(/\.$/, '');
  if (/^[\d.]+$/.test(host) || host.includes(':') || host.startsWith('[')) return { error: 'Vul een domeinnaam in, geen IP-adres.' };
  if (!HOST_RE.test(host)) return { error: 'Dit lijkt geen geldig webadres.' };
  if (/(^|\.)hackwijzer\.nl$/.test(host)) return { error: 'Hackwijzer controleert zichzelf niet via deze scan.' };
  if (/\.(local|internal|lan|home|corp|localhost|onion)$/.test(host)) return { error: 'Dit adres is niet openbaar bereikbaar.' };
  return { host };
}
