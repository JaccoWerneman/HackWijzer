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

export function grade(findings) {
  let punten = 100;
  let plafond = 'A';
  for (const f of findings) {
    if (f.ok) continue;
    punten -= f.aftrek || 0;
    if (f.plafond && ORDER.indexOf(f.plafond) > ORDER.indexOf(plafond)) plafond = f.plafond;
  }
  punten = Math.max(0, punten);
  let cijfer = letterFor(punten);
  if (ORDER.indexOf(plafond) > ORDER.indexOf(cijfer)) cijfer = plafond;
  return { punten, cijfer };
}
