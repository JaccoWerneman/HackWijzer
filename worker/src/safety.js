// Grenzen die voorkomen dat de scanner een wapen wordt:
// nooit interne of privé-adressen, en alleen gewone hostnamen.
import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_V4 = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];

function v4ToInt(ip) {
  return ip.split('.').reduce((acc, p) => (acc << 8) + Number(p), 0) >>> 0;
}

export function isBlockedIp(ip) {
  if (net.isIPv4(ip)) {
    const n = v4ToInt(ip);
    return BLOCKED_V4.some(([base, bits]) => {
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      return (n & mask) === (v4ToInt(base) & mask);
    });
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase();
    if (x === '::' || x === '::1') return true;
    const mapped = x.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isBlockedIp(mapped[1]);
    if (/^(fc|fd)/.test(x)) return true; // unique local
    if (/^fe[89ab]/.test(x)) return true; // link-local
    if (/^ff/.test(x)) return true; // multicast
    if (x.startsWith('2001:db8')) return true; // documentatie
    if (x.startsWith('64:ff9b')) return true; // NAT64
    return false;
  }
  return true;
}

const HOST_RE = /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))*\.[a-z]{2,63}$/;

// Maakt van wat iemand intypt een nette hostnaam, of gooit een fout met Nederlandse uitleg.
export function normalizeHost(input) {
  let s = String(input || '').trim().toLowerCase();
  if (!s) throw new UserError('Vul een webadres in, bijvoorbeeld jouwbedrijf.nl.');
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { throw new UserError('Dit lijkt geen geldig webadres.'); }
  if (!['http:', 'https:'].includes(u.protocol)) throw new UserError('Alleen websites (http of https) kunnen we controleren.');
  if (u.port && !['80', '443'].includes(u.port)) throw new UserError('We controleren alleen websites op de gewone poorten.');
  const host = u.hostname.replace(/\.$/, '');
  if (net.isIP(host) || host.startsWith('[')) throw new UserError('Vul een domeinnaam in, geen IP-adres.');
  if (!HOST_RE.test(host)) throw new UserError('Dit lijkt geen geldig webadres.');
  if (/(^|\.)hackwijzer\.nl$/.test(host)) throw new UserError('Hackwijzer controleert zichzelf niet via deze scan.');
  if (/\.(local|internal|lan|home|corp|localhost|onion)$/.test(host)) throw new UserError('Dit adres is niet openbaar bereikbaar.');
  return host;
}

export function baseDomain(host) {
  return host.replace(/^www\./, '');
}

/** shop.voorbeeld.nl hoort bij voorbeeld.nl, en shop.voorbeeld.co.uk bij voorbeeld.co.uk. */
export function hoofddomein(host) {
  const d = host.split('.');
  return d.slice(d.length > 2 && /^(co|com|org|net|gov|ac)$/.test(d.at(-2)) && d.at(-1).length === 2 ? -3 : -2).join('.');
}

export class UserError extends Error {}

// Zoekt de IP-adressen van een host op en weigert als er een intern adres tussen zit.
export async function resolvePublic(host) {
  if (process.env.SCANNER_DEV_SKIP_DNS === '1') return [{ address: host, family: 0 }];
  let addrs = [];
  try {
    addrs = await dns.lookup(host, { all: true, verbatim: true });
  } catch {
    throw new UserError('We konden dit webadres niet vinden. Klopt de spelling?');
  }
  if (!addrs.length) throw new UserError('We konden dit webadres niet vinden. Klopt de spelling?');
  if (addrs.some((a) => isBlockedIp(a.address))) throw new UserError('Dit adres wijst naar een intern netwerk en scannen we niet.');
  return addrs;
}

// Een lookup-functie voor http/tls die alleen vooraf goedgekeurde adressen teruggeeft.
export function pinnedLookup(addrs) {
  return (hostname, opts, cb) => {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    const a = addrs.find((x) => x.family === 4) || addrs[0];
    if (opts && opts.all) return cb(null, addrs.map((x) => ({ address: x.address, family: x.family })));
    cb(null, a.address, a.family);
  };
}
