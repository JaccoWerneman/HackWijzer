// Oordelen over een certificaat: klopt de keten, en is het tijd om te waarschuwen?
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';
import { requestOnce } from './http.js';

const DAG = 86400e3;

/**
 * Bij hoeveel dagen waarschuwt de bewaking? 10, 3 en 0. Certificaten verlengen zichzelf meestal als een derde
 * van de looptijd over is, dus op 10 dagen is er bijna altijd iets mis. Kort geldige certificaten
 * (een week) horen al laat te verlengen en melden we pas in het laatste kwart.
 */
export function certGrens({ van, tot }, nu = Date.now()) {
  const over = (tot - nu) / DAG, looptijd = (tot - van) / DAG;
  if (over <= 0) return 0;
  if (over > looptijd / 4) return null;
  return over <= 3 ? 3 : over <= 10 ? 10 : null;
}

/** Voor de scan: minder dan 21 dagen, maar nooit eerder dan het laatste kwart van de looptijd. */
export function verlooptBijna({ van, tot }, nu = Date.now()) {
  const over = (tot - nu) / DAG;
  return over < Math.min(21, Number.isFinite(+van) ? (tot - van) / DAG / 4 : 21);
}

const wortels = () => (wortels.lijst ??= tls.rootCertificates.map((p) => new X509Certificate(p)));
const tekent = (kind, ouder) => { try { return kind.checkIssued(ouder) && kind.verify(ouder.publicKey); } catch { return false; } };

async function haalUitgever(cert, haal) {
  const url = cert.infoAccess?.match(/CA Issuers - URI:(http:\/\/[^\s"]+)/i)?.[1];
  if (!url) return null;
  const r = await haal(url, { timeout: 5000, maxBody: 50_000, ruw: true });
  return r.status === 200 ? new X509Certificate(r.body) : null;
}

/**
 * De server stuurde alleen zijn eigen certificaat mee. Browsers halen het ontbrekende tussencertificaat dan meestal
 * zelf op, op het adres dat in het certificaat staat. Dat doen wij ook. Komen we uit bij een erkende uitgever, dan is
 * het certificaat goed en mist er alleen iets in de instellingen: 'keten'. Anders is het 'ongeldig'.
 * null = we konden het tussencertificaat nu niet ophalen, dus geen oordeel.
 */
export async function beoordeelKeten(host, probe, { haal = requestOnce, roots = wortels() } = {}) {
  if (!/UNABLE_TO_VERIFY_LEAF_SIGNATURE|UNABLE_TO_GET_ISSUER_CERT/.test(probe.authError || '')) return 'ongeldig';
  try {
    if (!probe.cert?.raw || tls.checkServerIdentity(host, probe.cert)) return 'ongeldig';
    let cert = new X509Certificate(probe.cert.raw);
    for (let i = 0; i < 4; i++) {
      if (roots.some((w) => tekent(cert, w))) return 'keten';
      let ouder;
      try { ouder = await haalUitgever(cert, haal); } catch { return null; }
      if (!ouder?.ca || !tekent(cert, ouder) || new Date(ouder.validTo) < new Date()) return 'ongeldig';
      cert = ouder;
    }
  } catch { /* onleesbaar certificaat */ }
  return 'ongeldig';
}
