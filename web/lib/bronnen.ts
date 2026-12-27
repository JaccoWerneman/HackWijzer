/** Maakt van een verwijzende site of utm_source een leesbare bron, zoals "Google" of "ChatGPT". */
export type BronSoort = 'zoek' | 'ai' | 'social' | 'mail' | 'site' | 'direct';

export const BRON_SOORTEN: Record<BronSoort, string> = {
  zoek: 'Zoekmachine', ai: 'AI-assistent', social: 'Sociale media', mail: 'E-mail', site: 'Andere site', direct: 'Direct',
};

// De volgorde telt: gemini.google.com en mail.google.com staan bewust vóór Google.
const BEKEND: [RegExp, string, BronSoort][] = [
  [/(^|\.)(chatgpt|openai)(\.com)?$/, 'ChatGPT', 'ai'],
  [/^gemini(\.google\.com)?$/, 'Gemini', 'ai'],
  [/^(copilot(\.microsoft\.com)?|copilot\.com)$/, 'Copilot', 'ai'],
  [/(^|\.)perplexity(\.ai)?$/, 'Perplexity', 'ai'],
  [/(^|\.)claude(\.ai)?$/, 'Claude', 'ai'],
  [/^(mail\.google\.com|com\.google\.android\.gm|gmail)$/, 'Gmail', 'mail'],
  [/^(outlook\..+|mail\.yahoo\.com|e-?mail|nieuwsbrief|newsletter)$/, 'E-mail', 'mail'],
  [/^(google|(www\.)?google\.[a-z.]{2,6}|com\.google\.android\.googlequicksearchbox)$/, 'Google', 'zoek'],
  [/^(bing|(www\.|cn\.)?bing\.com)$/, 'Bing', 'zoek'],
  [/(^|\.)duckduckgo(\.com)?$/, 'DuckDuckGo', 'zoek'],
  [/(^|\.)ecosia(\.org)?$/, 'Ecosia', 'zoek'],
  [/(^|\.)startpage(\.com)?$/, 'Startpage', 'zoek'],
  [/^search\.brave\.com$/, 'Brave Search', 'zoek'],
  [/(^|\.)qwant(\.com)?$/, 'Qwant', 'zoek'],
  [/(^|\.)search\.yahoo\.com$/, 'Yahoo', 'zoek'],
  [/(^|\.)yandex\.[a-z.]{2,6}$/, 'Yandex', 'zoek'],
  [/^(linkedin|lnkd\.in|com\.linkedin\.android)$|(^|\.)linkedin\.com$/, 'LinkedIn', 'social'],
  [/^(facebook|fb|com\.facebook\.katana)$|(^|\.)facebook\.com$/, 'Facebook', 'social'],
  [/^(instagram|ig)$|(^|\.)instagram\.com$/, 'Instagram', 'social'],
  [/^(x\.com|t\.co|twitter|com\.twitter\.android)$|(^|\.)twitter\.com$/, 'X', 'social'],
  [/^(reddit|com\.reddit\.frontpage)$|(^|\.)reddit\.com$/, 'Reddit', 'social'],
  [/^(youtube|youtu\.be)$|(^|\.)youtube\.com$/, 'YouTube', 'social'],
  [/^(whatsapp|com\.whatsapp)$|(^|\.)whatsapp\.com$/, 'WhatsApp', 'social'],
  [/^tiktok$|(^|\.)tiktok\.com$/, 'TikTok', 'social'],
  [/^pinterest$|(^|\.)pinterest\.[a-z.]{2,6}$/, 'Pinterest', 'social'],
];

const schoon = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase().replace(/[^a-z0-9.\-_ ]/g, '').slice(0, 80) : '');

/** utm_source wint van de verwijzende site, want die is er bewust op gezet. */
export function herkenBron(verwijzer: unknown, utmSource: unknown): { bron: string; soort: BronSoort } {
  const naam = schoon(utmSource) || schoon(verwijzer);
  if (!naam) return { bron: 'Direct', soort: 'direct' };
  for (const [re, bron, soort] of BEKEND) if (re.test(naam)) return { bron, soort };
  return { bron: naam.replace(/^www\./, ''), soort: 'site' };
}

export const schoneCampagne = (v: unknown) => schoon(v) || null;

/** Paden met iets persoonlijks erin (rapport-id, gescande site) worden samengevoegd, zodat die nooit in de telling staan. */
export function schoonPad(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 300 || !/^\/[a-z0-9/_.%-]*$/i.test(v)) return null;
  const pad = v.toLowerCase().replace(/\/+$/, '') || '/';
  if (/^\/(admin|api|account)(\/|$)/.test(pad)) return null;
  // Achter /inloggen/ staat de eenmalige sleutel uit de mail.
  if (pad.startsWith('/inloggen/')) return '/inloggen';
  if (pad.startsWith('/herscan/')) return '/herscan';
  if (pad.startsWith('/wachtlijst/')) return '/wachtlijst';
  if (pad.startsWith('/bestellen/')) return '/bestellen/[id]';
  if (pad.startsWith('/rapport/')) return '/rapport';
  if (pad.startsWith('/badge/')) return '/badge/[site]';
  // Vangnet voor latere pagina's met een id of sleutel in het adres.
  return pad.split('/').map((d) => (/[0-9a-f]{8}-[0-9a-f]{4}-/.test(d) || (d.length > 20 && !d.includes('-')) ? '[id]' : d)).join('/').slice(0, 150);
}
