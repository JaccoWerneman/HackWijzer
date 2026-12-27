// Gewone webverzoeken, zoals een browser ze doet, met een vast IP-adres per host
// en een controle op interne adressen bij elke doorverwijzing.
import http from 'node:http';
import https from 'node:https';
import { resolvePublic, pinnedLookup, UserError } from './safety.js';

export const USER_AGENT = 'Mozilla/5.0 (compatible; HackWijzer-scanner/1.0; +https://hackwijzer.nl/scanner)';
const MAX_BODY = 1_500_000;

const dev = () => process.env.SCANNER_DEV_SKIP_DNS === '1';

// timeout = zo lang mag het stil zijn, totaal = zo lang mag alles bij elkaar duren. Zonder totaal kan een server
// die elke paar seconden één teken stuurt, ons eindeloos bezighouden.
export function requestOnce(urlStr, { timeout = 10000, totaal = timeout * 2, method = 'GET', maxBody = MAX_BODY, headers = {}, /* body als Buffer */ ruw = false } = {}) {
  return new Promise(async (resolve, reject) => {
    let url;
    try { url = new URL(urlStr); } catch (e) { return reject(e); }
    if (url.port && !['80', '443'].includes(url.port)) return reject(new UserError('Andere poort dan 80/443'));
    let addrs;
    try { addrs = await resolvePublic(url.hostname); } catch (e) { return reject(e); }
    const lib = url.protocol === 'https:' ? https : http;
    let klok;
    const req = lib.request(url, {
      method,
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml,*/*;q=0.8', 'Accept-Language': 'nl,en;q=0.5', ...headers },
      lookup: dev() ? undefined : pinnedLookup(addrs),
      timeout,
      servername: url.hostname,
      rejectUnauthorized: false, // de certificaatcontrole doen we apart
      agent: false,
    }, (res) => {
      const chunks = [];
      let size = 0;
      res.on('data', (c) => {
        size += c.length;
        if (size <= maxBody) chunks.push(c);
        else res.destroy();
      });
      const done = () => { clearTimeout(klok); resolve({
        url: url.toString(),
        status: res.statusCode,
        headers: res.headers,
        setCookies: res.headers['set-cookie'] || [],
        body: ruw ? Buffer.concat(chunks) : Buffer.concat(chunks).toString('utf8'),
        authorized: res.socket?.authorized,
      }); };
      res.on('end', done);
      res.on('close', done);
      res.on('error', done);
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    klok = setTimeout(() => req.destroy(new Error('timeout')), totaal);
    req.on('error', (e) => { clearTimeout(klok); reject(e); });
    req.end();
  });
}

// Volgt maximaal 5 doorverwijzingen. Geeft de keten en het eindantwoord terug.
export async function fetchFollow(startUrl, opts = {}) {
  const chain = [];
  let url = startUrl;
  for (let i = 0; i < 6; i++) {
    let res;
    try { res = await requestOnce(url, opts); } catch (e) { e.keten = chain; throw e; } // hoe ver we wel kwamen
    chain.push({ url, status: res.status, location: res.headers.location || null });
    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      const next = new URL(res.headers.location, url);
      if (!['http:', 'https:'].includes(next.protocol)) return { final: res, chain };
      url = next.toString();
      continue;
    }
    return { final: res, chain };
  }
  throw Object.assign(new Error('Te veel doorverwijzingen'), { keten: chain });
}
