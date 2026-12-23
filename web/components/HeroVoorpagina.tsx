import Link from 'next/link';
import { ScanForm } from './ScanForm';

const CIJFERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

function Tekst() {
  return (
    <>
      <h1>Hoe staat de beveiliging van je website <mark>ervoor?</mark></h1>
      <p className="hv-lead">Vul je webadres in. Hackwijzer bekijkt in ongeveer een minuut wat iedere bezoeker van je site kan zien, en geeft je een cijfer van A tot F. Per punt staat erbij wat je kunt doen.</p>
      <div id="scan" className="hv-form"><ScanForm autoFocus label="Scan starten" notitie={false} /></div>
      <p className="hv-klein">Gratis en zonder account. We proberen niet in te breken en veranderen niets aan je site.</p>
      <p className="hv-abo">Liever dat wij blijven opletten? <a href="#bewaking">Bekijk bewaking</a></p>
    </>
  );
}

const PUNTEN: [string, string, string][] = [
  ['rood', 'Bezoekers gaan niet automatisch naar de veilige versie (https)', '+15'],
  ['rood', 'WordPress 6.2 is verouderd en heeft bekende lekken', '+15'],
  ['oranje', 'Geen DMARC: makkelijk nepmail uit jouw naam', '+5'],
];

function Schaal({ actief = 'D' }: { actief?: string }) {
  return (
    <div className="hv-schaal" role="img" aria-label={`Cijferschaal A tot F, dit voorbeeld scoort een ${actief}`}>
      {CIJFERS.map((c) => <span key={c} className={`g-${c}${c === actief ? ' actief' : ''}`} aria-hidden="true">{c}</span>)}
    </div>
  );
}

/** Bovenkant van de voorpagina: tekst op papier, rapportkaart recht op een groen vlak (gekozen 22 dec). */
export function HeroGesplitst() {
  return (
    <section className="hv hv-1">
      <div className="hv-1-links"><div className="hv-1-in"><Tekst /></div></div>
      <div className="hv-1-rechts">
        <figure className="hv-kaart">
          <div className="hv-kaart-kop"><span className="hv-site">bakkerijvoorbeeld.nl</span><span className="hv-tag">Voorbeeld</span></div>
          <div className="hv-kaart-cijfer">
            <span className="grade-pill g-D" aria-hidden="true">D</span>
            <div><strong>63 van de 100</strong><span>Duidelijke zwakke plekken</span></div>
          </div>
          <Schaal />
          <ol className="hv-punten">
            {PUNTEN.map(([k, t, p]) => <li key={t} className={k}><span>{t}</span><em>{p}</em></li>)}
          </ol>
          <figcaption><Link href="/voorbeeld">Bekijk het hele voorbeeldrapport</Link></figcaption>
        </figure>
      </div>
    </section>
  );
}
