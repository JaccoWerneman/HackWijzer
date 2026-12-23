// Keuzes en grenzen van het contactformulier. Los van actions.ts, omdat het formulier ze ook in de browser nodig heeft.
export const ONDERWERPEN = {
  vraag: 'Een vraag over mijn rapport',
  bezwaar: 'Mijn website niet meer scannen',
  diensten: 'De betaalde diensten',
  idee: 'Een idee of een fout op de site',
  anders: 'Iets anders',
} as const;
export type Onderwerp = keyof typeof ONDERWERPEN;
export const isOnderwerp = (v: string): v is Onderwerp => Object.hasOwn(ONDERWERPEN, v);
export const MAX = { naam: 80, email: 254, website: 200, bericht: 4000 } as const;
