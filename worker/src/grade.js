// Cijfer A t/m F: start op 100, trek punten af per bevinding, en pas plafonds toe.
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];

export function letterFor(points) {
  if (points >= 90) return 'A';
  if (points >= 80) return 'B';
  if (points >= 70) return 'C';
  if (points >= 60) return 'D';
  if (points >= 50) return 'E';
  return 'F';
}

// Ontbrekende beveiligingsinstellingen (groep 'headers') kosten samen hooguit
// zoveel punten, zodat een site met alleen ontbrekende headers niet lager dan C uitkomt.
export const MAX_AFTREK_HEADERS = 12;

export function grade(findings) {
  let punten = 100;
  let plafond = 'A';
  let headers = 0;
  for (const f of findings) {
    if (f.ok) continue;
    const aftrek = f.aftrek || 0;
    if (f.groep === 'headers') {
      const ruimte = Math.max(0, MAX_AFTREK_HEADERS - headers);
      const telt = Math.min(aftrek, ruimte);
      headers += telt;
      punten -= telt;
    } else {
      punten -= aftrek;
    }
    if (f.plafond && ORDER.indexOf(f.plafond) > ORDER.indexOf(plafond)) plafond = f.plafond;
  }
  punten = Math.max(0, punten);
  let cijfer = letterFor(punten);
  if (ORDER.indexOf(plafond) > ORDER.indexOf(cijfer)) cijfer = plafond;
  return { punten, cijfer };
}
