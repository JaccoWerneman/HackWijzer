import Link from 'next/link';
// Onderdelen voor de voorpagina: voorbeeldrapport, iconen en "voor wie".

const svg = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const Icon = {
  slot: () => <svg {...svg}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /><circle cx="12" cy="16" r="1.2" /></svg>,
  server: () => <svg {...svg}><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6" /></svg>,
  update: () => <svg {...svg}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /><path d="M12 8v4l3 2" /></svg>,
  mail: () => <svg {...svg}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  persoon: () => <svg {...svg}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
  winkel: () => <svg {...svg}><path d="M4 9h16l-1.5 11h-13z" /><path d="M8 9V7a4 4 0 0 1 8 0v2" /></svg>,
  wereld: () => <svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>,
  schild: () => <svg {...svg}><path d="M12 3 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" /><path d="m9 12 2 2 4-4" /></svg>,
  alarm: () => <svg {...svg}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></svg>,
  euro: () => <svg {...svg}><path d="M17 6.5A7 7 0 1 0 17 17.5" /><path d="M4 10h9M4 14h9" /></svg>,
  boek: () => <svg {...svg}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M8 7h7" /></svg>,
  stuur: () => <svg {...svg}><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></svg>,
  code: () => <svg {...svg}><path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></svg>,
};

const VOORBEELD = [
  { ernst: 'hoog', ico: '!', titel: 'Je site stuurt bezoekers niet automatisch naar de veilige versie (https)', tag: '+15 punten' },
  { ernst: 'hoog', ico: '!', titel: 'Verouderde WordPress-versie (6.2), met bekende lekken', tag: '+15 punten' },
  { ernst: 'middel', ico: '!', titel: 'Geen DMARC: oplichters kunnen makkelijker mail uit jouw naam sturen', tag: '+5 punten' },
  { ernst: 'ok', ico: '✓', titel: 'Certificaat geldig tot 14 maart 2027', tag: 'In orde' },
];

export function VoorbeeldRapport() {
  return (
    <div className="sample" aria-label="Voorbeeld van een rapport">
      <div className="sample-bar"><span /><span /><span /><em>hackwijzer.nl/rapport/…</em></div>
      <div className="sample-body">
        <div className="sample-head">
          <div className="big-grade g-D small">D</div>
          <div>
            <strong className="sample-host">bakkerijvoorbeeld.nl</strong>
            <p>Duidelijke zwakke plekken · 63 van de 100 punten</p>
          </div>
        </div>
        {VOORBEELD.map((f) => (
          <div key={f.titel} className="sample-row">
            <span className={`ico ico-${f.ernst}`} aria-hidden="true">{f.ico}</span>
            <span className="ttl">{f.titel}</span>
            <span className="tag">{f.tag}</span>
          </div>
        ))}
        <p className="sample-more">Per punt: waarom het belangrijk is, wat je eraan doet en een kant-en-klaar bericht voor je webbouwer. <Link href="/voorbeeld">Bekijk het hele voorbeeldrapport</Link></p>
      </div>
      <span className="sample-label">Voorbeeld</span>
    </div>
  );
}

export function VoorWie() {
  const items = [
    { icon: Icon.persoon, titel: 'Zzp’ers en kleine bedrijven', tekst: 'Je website is je visitekaartje, maar je hebt geen IT-afdeling. Wij vertellen in gewone taal of het goed zit en wat je kunt doen.' },
    { icon: Icon.winkel, titel: 'Webwinkels', tekst: 'Klanten vullen bij jou hun gegevens in. Een slotje dat niet klopt of verouderde software kost vertrouwen en omzet.' },
    { icon: Icon.code, titel: 'Webbouwers', tekst: 'Controleer in één minuut de sites van je klanten en stuur een helder rapport door, of gebruik het als start van een gesprek.', link: '/voor-webbouwers' },
  ] as { icon: () => React.JSX.Element; titel: string; tekst: string; link?: string }[];
  return (
    <div className="cards">
      {items.map(({ icon: I, titel, tekst, link }) => (
        <div key={titel} className="card">
          <span className="card-ico"><I /></span>
          <h3>{titel}</h3>
          <p>{tekst}{link && <> <Link href={link}>Lees hoe dat werkt</Link></>}</p>
        </div>
      ))}
    </div>
  );
}
