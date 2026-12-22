import Link from 'next/link';
import type { ReactNode } from 'react';
import { ScanForm } from './ScanForm';

const CIJFERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

function Tekst({ licht = false }: { licht?: boolean }) {
  return (
    <>
      <h1>Hoe staat de beveiliging van je website <mark>ervoor?</mark></h1>
      <p className="hv-lead">Vul je webadres in. Hackwijzer bekijkt in ongeveer een minuut wat iedere bezoeker van je site kan zien, en geeft je een cijfer van A tot F. Per punt staat erbij wat je kunt doen.</p>
      <div id="scan" className={`hv-form${licht ? ' licht' : ''}`}><ScanForm label="Scan starten" notitie={false} /></div>
      <p className="hv-klein">Gratis en zonder account. We proberen niet in te breken en veranderen niets aan je site.</p>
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

/** 1. Gesplitst: tekst op papier, rapport recht op een groen vlak. */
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

/** 2. Zoekveld centraal, met de schaal en drie voorbeeldpunten eronder. */
export function HeroCentraal() {
  return (
    <section className="hv hv-2">
      <div className="wrap hv-2-in">
        <Tekst licht />
        <div className="hv-2-voorbeeld">
          <div className="hv-2-cijfer">
            <Schaal />
            <p>Voorbeeld: <strong>bakkerijvoorbeeld.nl</strong> scoort een D, 63 van de 100. <Link href="/voorbeeld">Bekijk het rapport</Link></p>
          </div>
          <ul className="hv-2-punten">
            {PUNTEN.map(([k, t, p]) => <li key={t} className={k}><em>{p} punten</em><span>{t}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Tekening(): ReactNode {
  return (
    <svg viewBox="0 0 480 380" className="hv-3-tekening" role="img" aria-label="Een website in een browservenster, met een vergrootglas en een cijfer dat van D naar B gaat">
      <rect x="20" y="40" width="360" height="270" rx="18" fill="#FBFAF6" />
      <path d="M20 58a18 18 0 0 1 18-18h324a18 18 0 0 1 18 18v22H20z" fill="#E7E1D1" />
      <circle cx="46" cy="60" r="6" fill="#C9C1AD" /><circle cx="66" cy="60" r="6" fill="#C9C1AD" /><circle cx="86" cy="60" r="6" fill="#C9C1AD" />
      <rect x="110" y="51" width="200" height="18" rx="9" fill="#FBFAF6" />
      <rect x="118" y="56" width="9" height="8" rx="2" fill="#0E7A57" />
      <rect x="48" y="104" width="150" height="16" rx="8" fill="#1B1E22" opacity=".85" />
      <rect x="48" y="132" width="210" height="10" rx="5" fill="#C9C1AD" />
      <rect x="48" y="150" width="180" height="10" rx="5" fill="#C9C1AD" />
      <rect x="48" y="182" width="96" height="30" rx="8" fill="#F2C14E" />
      <rect x="48" y="236" width="140" height="52" rx="10" fill="#EDE7D8" />
      <rect x="204" y="236" width="140" height="52" rx="10" fill="#EDE7D8" />
      <circle cx="318" cy="168" r="70" fill="#FBFAF6" stroke="#1B1E22" strokeWidth="12" />
      <circle cx="318" cy="168" r="52" fill="#E6F2EC" />
      <path d="M368 220l52 52" stroke="#1B1E22" strokeWidth="22" strokeLinecap="round" />
      <path d="M318 132l30 11v20c0 18-12 30-30 36-18-6-30-18-30-36v-20z" fill="#0E7A57" />
      <path d="M305 166l9 9 17-18" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(270 300)">
        <rect width="62" height="62" rx="12" fill="#EA580C" /><text x="31" y="44" textAnchor="middle" fontSize="36" fontWeight="700" fill="#fff" fontFamily="Georgia, serif">D</text>
        <path d="M76 31h34m-10-10 10 10-10 10" stroke="#FBFAF6" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="122" width="62" height="62" rx="12" fill="#65A30D" /><text x="153" y="44" textAnchor="middle" fontSize="36" fontWeight="700" fill="#fff" fontFamily="Georgia, serif">B</text>
      </g>
    </svg>
  );
}

/** 3. Groen vlak met een eigen tekening in de stijl van de artikelen. */
export function HeroTekening() {
  return (
    <section className="hv hv-3">
      <div className="wrap hv-3-in">
        <div><Tekst /></div>
        <div className="hv-3-beeld">
          <Tekening />
          <p>Zie wat er beter kan, en hoeveel punten elke oplossing oplevert. <Link href="/voorbeeld">Bekijk een voorbeeld</Link></p>
        </div>
      </div>
    </section>
  );
}
