// Vergelijking gratis basisscan vs. volledige check. Gebruikt op de voorpagina en onder elk rapport.
export const PRIJS = { volledig: '€39', herstel: 'vanaf €149', wachter: '€9 per maand' };

const GRATIS = [
  'Cijfer van A tot F',
  'Certificaat, https en serverinstellingen',
  'Verouderde software die iedereen kan zien',
  'Algemene uitleg per punt',
];

const ALLEEN_VOLLEDIG = [
  'Bekende lekken in je plugins, thema en CMS (zoals WordPress), met de versie die je nu draait',
  'Gevoelige bestanden die per ongeluk openstaan, zoals back-ups, wachtwoordbestanden en .git-mappen',
  'Inlog- en beheerpagina’s die voor iedereen bereikbaar zijn',
  'Je mailinstellingen volledig, zodat oplichters niet uit jouw naam kunnen mailen',
  'Per probleem een stappenplan voor jouw platform, of een kant-en-klare opdracht voor je webbouwer',
  'Een nette pdf om te bewaren of door te sturen, en een gratis herscan binnen 30 dagen',
];

export function Vergelijking({ binnenkort = false }: { binnenkort?: boolean }) {
  return (
    <div className="compare">
      <div className="col">
        <h3>Gratis basisscan <span className="price">€0</span></h3>
        <p className="form-note" style={{ marginTop: 0 }}>Kijkt naar de buitenkant, net als elke bezoeker.</p>
        <ul className="checks">{GRATIS.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
      <div className="col pro">
        <h3>Volledige check <span className="price">{PRIJS.volledig} eenmalig</span></h3>
        <p className="form-note" style={{ marginTop: 0 }}>Alles van de gratis scan, plus{binnenkort ? ' (binnenkort)' : ''}:</p>
        <ul className="checks plus">{ALLEEN_VOLLEDIG.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </div>
  );
}
