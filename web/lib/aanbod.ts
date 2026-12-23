// Het aanbod: prijzen en wat je ervoor krijgt. Wijzig prijzen alleen hier.
export type Product = 'eenmalig' | 'maand' | 'jaar';

export const AANBOD: Record<Product, { naam: string; cent: number; per: string; elkeDagen: number | null; uitleg: string }> = {
  eenmalig: { naam: 'Volledige check', cent: 3995, per: 'eenmalig', elkeDagen: null, uitleg: 'Eén volledige check met stappenplan. Daarna kun je 30 dagen lang opnieuw controleren of het is opgelost.' },
  maand: { naam: 'Bewaking per maand', cent: 900, per: 'per maand', elkeDagen: 30, uitleg: 'Na een volledige check: elke maand een nieuwe controle en een mail met wat er is veranderd. Tussendoor een waarschuwing bij een nieuw lek of als je site offline is. Per maand opzegbaar.' },
  jaar: { naam: 'Bewaking per jaar', cent: 8900, per: 'per jaar', elkeDagen: 14, uitleg: 'De volledige check zit erbij, en daarna elke twee weken een nieuwe controle. Tussendoor een waarschuwing bij een nieuw lek of als je site offline is.' },
};
// Pakket voor webbouwers (prijs gekozen door Jacco op 23 december 2026). Nog niet te bestellen; er is nog geen product in de winkel.
export const BUREAU = { cent: 2900, sites: 10 };
export const HERCONTROLE_DAGEN = 30;

export function euro(cent: number) {
  return `€ ${(cent / 100).toLocaleString('nl-NL', cent % 100 ? { minimumFractionDigits: 2 } : {})}`;
}
/** Wat een jaar los zou kosten: de check plus twaalf maanden. */
export const JAAR_LOS = AANBOD.eenmalig.cent + 12 * AANBOD.maand.cent;
export const JAAR_KORTING = Math.round((1 - AANBOD.jaar.cent / JAAR_LOS) * 100);

/** Hoofdschakelaar. Zolang VERKOOP_AAN niet op 1 staat, ziet een bezoeker de wachtlijst en geen bestelknop. */
export const verkoopAan = () => process.env.VERKOOP_AAN === '1';
