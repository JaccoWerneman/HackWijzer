// Grenzen van de gratis diensten. Houd ze gelijk aan GRENZEN in worker/src/verbruik.js (een test controleert dat).
export const GRENZEN = {
  google: 40_000,
  mailDag: 100,
  mailMaand: 3_000,
  databaseMb: 500,
};
export const WAARSCHUW_BIJ = 0.9;
/** De worker controleert elke bewaakte website twee keer per dag bij Google. */
export const GOOGLE_PER_SITE_PER_MAAND = 2 * 31;
/** Wanneer de prijzen op het tabblad Verbruik voor het laatst zijn nagekeken. */
export const PRIJZEN_NAGEKEKEN = '23 december 2026';
