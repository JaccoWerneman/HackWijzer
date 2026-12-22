// Advies dat afhangt van het platform achter de site. Wordt toegepast bij het tonen van een rapport,
// zodat ook rapporten die al in de database staan het juiste advies laten zien.

export type PlatformInfo = { cms: string | null; server: string | null; via_cloudflare: boolean; dns?: string | null; mail?: string | null };
type Meta = { platform?: PlatformInfo; ip?: string[] | null };

const CMS: Record<string, string> = { wordpress: 'WordPress', shopify: 'Shopify', wix: 'Wix', squarespace: 'Squarespace', joomla: 'Joomla', drupal: 'Drupal', nextjs: 'Next.js' };
export const cmsNaam = (c: string | null | undefined) => (c ? CMS[c] ?? c : null);

/** Platforms waar de klant zelf niet bij de server kan. */
const GESLOTEN = ['shopify', 'wix', 'squarespace'];

/** Oudere gratis rapporten hebben geen platform. Shopify is dan nog te herkennen aan het vaste IP-adres. */
export const platformVan = (m: Meta): PlatformInfo | undefined =>
  m.platform ?? (m.ip?.some((ip) => ip.startsWith('23.227.38.')) ? { cms: 'shopify', server: null, via_cloudflare: true } : undefined);

/**
 * Naam van het platform als dat dit punt zelf regelt en de klant (of een webbouwer) er niet bij kan.
 * De cookies die we meten komen uit het antwoord van de server, en die is bij deze platforms niet van de klant.
 */
export function regeltPlatform(sleutel: string, p: PlatformInfo | undefined | null): string | null {
  if (!p?.cms || !GESLOTEN.includes(p.cms)) return null;
  const vast = /^(header\.|hsts\.|tls\.|cookies\.onveilig|software\.versie|securitytxt$)/.test(sleutel) || (sleutel === 'dns.caa' && p.cms === 'wix');
  return vast ? cmsNaam(p.cms) : null;
}

// Uitgevers die een platform nodig heeft om het certificaat te vernieuwen. Nagekeken op 22 december 2026:
// Shopify    https://help.shopify.com/en/manual/domains/ssl (alle drie verplicht als je CAA gebruikt)
// Vercel     https://vercel.com/kb/guide/domain-not-generating-ssl-certificate (pki.goog en sectigo.com als reserve)
// Cloudflare https://developers.cloudflare.com/ssl/reference/certificate-authorities/
// Wix        https://support.wix.com/en/article/request-supporting-caa-records (CAA wordt niet ondersteund)
// Shopify staat ook in worker/src/scan.js (CAA_NODIG). Houd die gelijk.
const UITGEVERS = {
  shopify: ['letsencrypt.org', 'pki.goog', 'ssl.com'],
  vercel: ['letsencrypt.org', 'pki.goog', 'sectigo.com'],
  cloudflare: ['letsencrypt.org', 'pki.goog', 'ssl.com'],
};

/** Welke uitgevers in elk geval in het CAA-record horen, of null als we dat van buitenaf niet weten. */
export function caaUitgevers(p: PlatformInfo | undefined | null): { naam: string; lijst: string[] } | null {
  if (!p) return null;
  if (p.cms === 'shopify') return { naam: 'Shopify', lijst: UITGEVERS.shopify };
  if (p.cms && GESLOTEN.includes(p.cms)) return null;
  if (p.server === 'vercel') return { naam: 'Vercel', lijst: UITGEVERS.vercel };
  if (p.via_cloudflare) return { naam: 'Cloudflare', lijst: UITGEVERS.cloudflare };
  return null;
}

const opsomming = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`);

function oplossing(sleutel: string, p: PlatformInfo | undefined): string | null {
  if (sleutel === 'dns.caa') {
    if (p?.cms === 'wix') return 'Voeg geen CAA-record toe. Wix ondersteunt dat niet, en je certificaat kan er door mislukken. Je kunt dit punt laten staan.';
    const u = caaUitgevers(p);
    if (u) return `Een CAA-record is niet verplicht. Wil je het toch, sta dan voor ${u.naam} deze uitgevers alle ${u.lijst.length === 3 ? 'drie' : u.lijst.length} toe: ${opsomming(u.lijst)}. Vergeet je er een, dan kan het vernieuwen van je certificaat mislukken.${u.naam === 'Shopify' ? '' : ' Vraag je webbouwer of er nog meer uitgevers in gebruik zijn, ook voor subdomeinen.'}`;
    return 'Een CAA-record is niet verplicht. Wil je het toch, vraag dan eerst je hostingpartij welke uitgevers je certificaten maken en vernieuwen, ook voor subdomeinen. Zet ze er allemaal in. Vergeet je er een, dan kan het vernieuwen van je certificaat mislukken.';
  }
  const naam = regeltPlatform(sleutel, p);
  if (!naam) return null;
  if (sleutel === 'cookies.onveilig') return `Deze cookies zet ${naam} zelf. Jij en je webbouwer kunnen ze niet aanpassen. Je hoeft hier niets te doen.`;
  if (sleutel === 'securitytxt') return `Bij ${naam} kun je dit bestand meestal niet zelf plaatsen. Zet liever een duidelijk mailadres op je contactpagina.`;
  return `Dit regelt ${naam} op de server. Meestal kun je het zelf niet aanpassen, en een webbouwer ook niet. Je kunt dit punt laten staan.`;
}

/** Zet per bevinding het juiste advies neer. `regelt` is gevuld als het platform dit punt zelf regelt. */
export function metAdvies<F extends { sleutel: string; ok: boolean; oplossing: string | null }>(findings: F[], meta: Meta): (F & { regelt?: string })[] {
  const p = platformVan(meta);
  return findings.map((f) => {
    if (f.ok) return f;
    const regelt = regeltPlatform(f.sleutel, p);
    return { ...f, oplossing: oplossing(f.sleutel, p) ?? f.oplossing, ...(regelt ? { regelt } : {}) };
  });
}
