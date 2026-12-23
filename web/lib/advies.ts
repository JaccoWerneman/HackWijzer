// Advies dat afhangt van het platform achter de site. Wordt toegepast bij het tonen van een rapport,
// zodat ook rapporten die al in de database staan het juiste advies laten zien.

export type PlatformInfo = { cms: string | null; server: string | null; via_cloudflare: boolean; dns?: string | null; mail?: string | null };
type Meta = { platform?: PlatformInfo; ip?: string[] | null; certificaat?: { uitgever?: string | null } | null };
/** Wat X-Frame-Options nu zegt, als dat uitmaakt voor het CSP-advies. */
export type Kader = 'deny' | 'onbekend';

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

/**
 * frame-ancestors gaat voor op X-Frame-Options. Staat er nu DENY, dan zou 'self' de regel dus ruimer maken.
 * Rapporten van voor 23 december 2026 bewaarden de waarde niet; dan noemen we beide mogelijkheden.
 */
function kaderVan(findings: { sleutel: string; detail: string | null }[]): Kader | undefined {
  const f = findings.find((x) => x.sleutel === 'header.frame.ok');
  if (!f) return undefined;
  if (!f.detail) return 'onbekend';
  return /:\s*deny\b/i.test(f.detail) ? 'deny' : undefined;
}
export const KADER_UITLEG: Record<Kader, string> = {
  deny: "Kies 'none' en niet 'self'. Je site stuurt nu X-Frame-Options: DENY, en met 'self' zou de regel ruimer worden dan nu.",
  onbekend: "Stuurt je site nu X-Frame-Options: DENY? Gebruik dan frame-ancestors 'none', anders wordt de regel ruimer dan nu.",
};

/** Zonder rua komen er geen overzichten binnen, en dan weet niemand of strenger veilig kan. */
export const heeftRua = (dmarc: string | null) => /\brua\s*=\s*mailto:/i.test(dmarc || '');
export const DMARC_EIGEN_MAIL = 'Mail je zelf met een adres op je eigen domein vanuit bijvoorbeeld Gmail, iCloud of Outlook? Controleer die mail dan extra goed. Staat die dienst niet goed ingesteld voor je domein, dan komt je mail straks in de spam.';

function oplossing(sleutel: string, p: PlatformInfo | undefined, detail: string | null, kader: Kader | undefined): string | null {
  if (sleutel === 'header.csp' && !regeltPlatform(sleutel, p)) {
    return `Laat je webbouwer een Content-Security-Policy instellen. Begin eenvoudig, bijvoorbeeld met frame-ancestors '${kader === 'deny' ? 'none' : 'self'}'; object-src 'none'; base-uri 'self', en breid later uit.${kader ? ` ${KADER_UITLEG[kader]}` : ''}`;
  }
  if (sleutel === 'mail.dmarc') return 'Zet een TXT-record op _dmarc.jouwdomein.nl, bijvoorbeeld v=DMARC1; p=none; rua=mailto:dmarc@jouwdomein.nl. Kijk een paar weken in de overzichten of al je eigen mail wordt goedgekeurd en ga dan pas naar p=quarantine.';
  if (sleutel === 'mail.dmarc-zwak') {
    return heeftRua(detail) ? 'Kijk in de overzichten of al je eigen mail wordt goedgekeurd. Klopt dat een paar weken lang, zet de regel dan op p=quarantine.'
      : 'Voeg eerst een adres toe voor de overzichten (rua=mailto:). Nu worden die nergens heen gestuurd. Wordt al je eigen mail een paar weken lang goedgekeurd, zet de regel dan op p=quarantine.';
  }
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
export function metAdvies<F extends { sleutel: string; ok: boolean; detail: string | null; oplossing: string | null }>(findings: F[], meta: Meta): (F & { regelt?: string; kader?: Kader })[] {
  const p = platformVan(meta);
  const uitgever = meta.certificaat?.uitgever;
  return findings.map((f) => {
    if (f.ok) return f;
    const regelt = regeltPlatform(f.sleutel, p);
    const kader = f.sleutel === 'header.csp' ? kaderVan(findings) : undefined;
    return {
      ...f, oplossing: oplossing(f.sleutel, p, f.detail, kader) ?? f.oplossing,
      // Wie een CAA-record maakt, moet weten waar het huidige certificaat vandaan komt.
      ...(f.sleutel === 'dns.caa' && !f.detail && !regelt && uitgever ? { detail: `Je certificaat komt nu van ${uitgever}.` } : {}),
      ...(regelt ? { regelt } : {}), ...(kader ? { kader } : {}),
    };
  });
}
