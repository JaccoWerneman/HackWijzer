// Zelfde berekening als worker/src/grade.js, voor "wat levert dit punt op?" in het rapport.
// Houd die twee gelijk als de berekening verandert.
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const MAX_AFTREK_HEADERS = 12;

type Telt = { ok: boolean; aftrek: number; groep: string; plafond?: string | null };

export function letterFor(p: number) {
  return p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : p >= 50 ? 'E' : 'F';
}

export function bereken(findings: Telt[]) {
  let punten = 100;
  let plafond = 'A';
  let headers = 0;
  for (const f of findings) {
    if (f.ok) continue;
    let aftrek = f.aftrek || 0;
    if (f.groep === 'headers') {
      aftrek = Math.min(aftrek, Math.max(0, MAX_AFTREK_HEADERS - headers));
      headers += aftrek;
    }
    punten -= aftrek;
    if (f.plafond && ORDER.indexOf(f.plafond) > ORDER.indexOf(plafond)) plafond = f.plafond;
  }
  punten = Math.max(0, punten);
  let cijfer = letterFor(punten);
  if (ORDER.indexOf(plafond) > ORDER.indexOf(cijfer)) cijfer = plafond;
  return { punten, cijfer };
}

/** Wat het oplossen van één bevinding oplevert, met de andere bevindingen gelijk. */
export function winst<T extends Telt>(findings: T[], f: T) {
  const nu = bereken(findings);
  const na = bereken(findings.filter((x) => x !== f));
  return { punten: na.punten - nu.punten, van: nu.cijfer, naar: na.cijfer };
}
