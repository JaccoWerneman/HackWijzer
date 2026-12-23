export type Blok = string | { cijfer: string; titel: string; sub?: string } | { lijst: { kop?: string; tekst?: string }[] };
export type Mail = { onderwerp: string; tekst: string; html: string };
export function maakMail(m: {
  onderwerp: string; voorproef: string; kop: string; blokken: Blok[];
  knop?: { tekst: string; url: string }; kaleLink?: boolean; na?: string[];
  voet?: (string | { tekst: string; link: string; url: string })[];
}): Mail;
