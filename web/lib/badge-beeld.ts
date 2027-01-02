import { SITE } from '@/lib/site';

// Met deze cijfers tonen we een cijfer op de badge. Lager tonen we nooit openbaar:
// dan wordt de badge een gewone link naar de gratis check, zonder oordeel over de site.
export const BADGE_CIJFERS = ['A', 'B'];
/** Zo lang blijft een cijfer op de badge staan. Gelijk aan de bewaartermijn van rapporten. */
export const BADGE_DAGEN = 90;
export const BADGE_MAAT = { breedte: 240, hoogte: 72 };

const KLEUR: Record<string, string> = { A: '#047857', B: '#4D7C0F' };

export type BadgeStand = { cijfer: string; op: Date };

export function badgeDatum(d: Date) {
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
}

/**
 * De code die iemand op zijn site plakt. rel="nofollow" is bewust: Google rekent links in
 * widgets die op veel sites staan anders als linkspam. Zet er ook geen zoekwoorden in.
 * target="_blank" is nodig voor Wix: daar staat de code in een iframe, en onze pagina mag niet in een iframe openen.
 */
export function badgeCode(host: string) {
  const { breedte, hoogte } = BADGE_MAAT;
  return `<a href="${SITE.url}/badge/${host}" target="_blank" rel="nofollow noopener"><img src="${SITE.url}/api/badge/${host}" alt="Websitecheck door Hackwijzer" width="${breedte}" height="${hoogte}" loading="lazy"></a>`;
}

/** Kant-en-klaar bericht voor wie de site niet zelf beheert. */
export function badgeBericht(host: string, cijfer: string) {
  return `Hoi,

Mijn website ${host} kreeg een ${cijfer} bij de gratis scan van Hackwijzer. Wil je de badge met dat cijfer op de site zetten, bijvoorbeeld in de voettekst?

Dit is de code. Plak hem als HTML en laat hem precies zo staan:

${badgeCode(host)}

De badge werkt zichzelf bij na elke nieuwe scan. Meer uitleg: ${SITE.url}/badge

Groet,
`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = 'font-family="Helvetica Neue,Helvetica,Arial,sans-serif"';
const schild = (x: number, y: number, maat: number) => `<svg x="${x}" y="${y}" width="${maat}" height="${maat}" viewBox="0 0 32 32"><path d="M16 3.2 26.5 7v8.3c0 6.6-4.3 11.4-10.5 13.5C9.8 26.7 5.5 21.9 5.5 15.3V7Z" fill="none" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/><path d="M21.2 10.3 17.6 17.4 10.8 21.7 14.4 14.6Z" fill="#10B981"/><circle cx="16" cy="16" r="1.35" fill="#fff"/></svg>`;

/** De badge als los SVG-plaatje (lettertypes van de bezoeker zelf, dus ruim opgezet). */
export function badgeSvg(host: string, stand: BadgeStand | null) {
  const { breedte: b, hoogte: h } = BADGE_MAAT;
  const naam = host.length > 27 ? `${host.slice(0, 26)}…` : host;
  const titel = stand
    ? `${host} kreeg een ${stand.cijfer} bij de scan van Hackwijzer op ${badgeDatum(stand.op)}`
    : 'Doe de gratis websitecheck van Hackwijzer';
  const inhoud = stand
    ? `<rect x="10" y="10" width="52" height="52" rx="11" fill="${KLEUR[stand.cijfer]}"/>
<text x="36" y="47.5" ${FONT} font-size="33" font-weight="700" fill="#fff" text-anchor="middle">${stand.cijfer}</text>
${schild(71, 9, 19)}
<text x="93" y="23.5" ${FONT} font-size="14" font-weight="700" fill="#0F172A">Hackwijzer</text>
<text x="74" y="42" ${FONT} font-size="${naam.length > 20 ? 10.5 : 12}" fill="#0F172A">${esc(naam)}</text>
<text x="74" y="58" ${FONT} font-size="10.5" fill="#475569">Gescand ${badgeDatum(stand.op)}</text>`
    : `${schild(9, 11, 50)}
<text x="66" y="32" ${FONT} font-size="14" font-weight="700" fill="#0F172A">Hackwijzer</text>
<text x="66" y="50" ${FONT} font-size="11.5" fill="#475569">Doe de gratis websitecheck</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${h}" viewBox="0 0 ${b} ${h}" role="img" aria-label="${esc(titel)}"><title>${esc(titel)}</title>
<rect x=".75" y=".75" width="${b - 1.5}" height="${h - 1.5}" rx="13" fill="#fff" stroke="#CBD5E1" stroke-width="1.5"/>
${inhoud}
</svg>`;
}
