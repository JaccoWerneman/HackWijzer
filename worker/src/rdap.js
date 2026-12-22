// Verloopt de domeinnaam? Dat vragen we op via RDAP, de openbare opvolger van WHOIS.
// Let op: niet elke extensie geeft een einddatum. Bij .nl loopt een naam door tot hij wordt opgezegd;
// daar kunnen we alleen zien dát hij is opgezegd. We doen nooit alsof we een datum weten.
let boot = { op: 0, servers: new Map() };

async function haal(url) {
  return fetch(url, { headers: { accept: 'application/rdap+json, application/json' }, signal: AbortSignal.timeout(10000) });
}

async function server(tld) {
  if (Date.now() - boot.op > 86400e3) {
    const j = await (await haal('https://data.iana.org/rdap/dns.json')).json();
    const servers = new Map();
    for (const [tlds, urls] of j.services || []) {
      const url = urls.find((u) => u.startsWith('https:'));
      if (url) for (const t of tlds) servers.set(t.toLowerCase(), url.replace(/\/?$/, '/'));
    }
    boot = { op: Date.now(), servers };
  }
  return boot.servers.get(tld) || null;
}

export function leesRdap(j) {
  const status = (j.status || []).map((s) => String(s).toLowerCase());
  if (status.includes('pending delete') || status.includes('redemption period')) return { status: 'opgezegd', tot: null };
  const d = new Date((j.events || []).find((e) => e.eventAction === 'expiration')?.eventDate || NaN);
  return Number.isFinite(+d) ? { status: 'goed', tot: d.toISOString() } : { status: 'geen-datum', tot: null };
}

/** { status, tot } of null als we het nu niet konden opvragen. */
export async function domeinStand(host) {
  try {
    let naam = host.replace(/^www\./, '');
    const url = await server(naam.split('.').at(-1));
    if (!url) return { status: 'geen-datum', tot: null };
    // Bij shop.voorbeeld.nl staat alleen voorbeeld.nl geregistreerd: steeds een stukje korter proberen.
    while (naam.includes('.')) {
      const r = await haal(`${url}domain/${encodeURIComponent(naam)}`);
      if (r.ok) return leesRdap(await r.json());
      if (r.status !== 404 && r.status !== 400) return null;
      naam = naam.slice(naam.indexOf('.') + 1);
    }
    return null;
  } catch { return null; }
}
