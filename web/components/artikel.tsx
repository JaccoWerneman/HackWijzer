/*
 * Onderdelen voor in de artikelen (web/lib/articles.tsx). Gebruik precies deze namen.
 * Alle tekstvelden mogen ook links en vetgedrukte tekst bevatten (ReactNode).
 * Iconen kies je met een naam: slot, waarschuwing, zoeken, persoon, mail, update,
 * server, code, euro, schild, doorsturen, stekker.
 *
 * <Opening>Je krijgt een mail van een klant: "Je website zegt dat hij niet veilig is."</Opening>
 *
 * <KortAntwoord stappen={['Doe de gratis scan.', 'Kijk welke punten rood zijn.', 'Stuur het bericht naar je webbouwer.']}>
 *   Of je website veilig is, test je in twee delen: de buitenkant en de binnenkant.
 * </KortAntwoord>
 *
 * <Kaartjes items={[
 *   { icoon: 'slot', titel: 'Het slotje', tekst: <>Zorgt dat gegevens <strong>versleuteld</strong> gaan.</> },
 *   { icoon: 'update', titel: 'Updates', tekst: 'Oude software is de bekendste ingang.' },
 * ]} />
 *
 * <Stappen items={[
 *   { titel: 'Doe de scan', tekst: 'Vul je webadres in op de voorpagina.' },
 *   { titel: 'Lees het rapport', tekst: 'Begin bij de rode punten.' },
 * ]} />
 *
 * <Vergelijk
 *   links={{ titel: 'Wat jij ziet', tekst: 'Je website werkt gewoon.' }}
 *   rechts={{ titel: 'Wat je klant ziet', tekst: 'Een waarschuwing: "Niet veilig".' }}
 *   bijschrift="Jij merkt vaak niets, je bezoeker wel."
 * />
 *
 * <Bericht onderwerp="Kun je dit voor me nakijken?">
 *   <p>Hoi,</p>
 *   <p>Kun je de beveiligingsinstellingen van mijn website nakijken?</p>
 * </Bericht>
 *
 * <Uitslag cijfer="D" tekst="Duidelijke zwakke plekken. Pak eerst de rode punten aan." />
 *
 * <CijferVerdeling titel="Cijfers per groep" rijen={[{ naam: 'Kappers', aantallen: { A: 2, B: 9, C: 35, D: 23, E: 20, F: 11 } }]} bron="..." />
 *
 * <Balken titel="Wat gaat er mis?" items={[{ naam: 'Verouderde software', pct: 20 }]} bron="..." />   (procenten, 0 tot 100)
 *
 * <ScanHalverwege />   of   <ScanHalverwege>Benieuwd of jouw slotje goed staat?</ScanHalverwege>
 */
import type { ReactNode } from 'react';
import { ScanForm } from './ScanForm';
import { KopieerBericht } from './KopieerBericht';

const svg = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

export const ICONEN = {
  slot: <svg {...svg}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>,
  waarschuwing: <svg {...svg}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></svg>,
  zoeken: <svg {...svg}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>,
  persoon: <svg {...svg}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
  mail: <svg {...svg}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  update: <svg {...svg}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>,
  server: <svg {...svg}><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01" /></svg>,
  code: <svg {...svg}><path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" /></svg>,
  euro: <svg {...svg}><path d="M17 6.5A7 7 0 1 0 17 17.5" /><path d="M4 10h9M4 14h9" /></svg>,
  schild: <svg {...svg}><path d="M12 3 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" /><path d="m9 12 2 2 4-4" /></svg>,
  doorsturen: <svg {...svg}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  stekker: <svg {...svg}><path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4" /></svg>,
};
export type IcoonNaam = keyof typeof ICONEN;

function Tekst({ children }: { children: ReactNode }) {
  return typeof children === 'string' ? <p>{children}</p> : <>{children}</>;
}

/** Eerste alinea, iets groter, voor een herkenbare situatie. */
export function Opening({ children }: { children: ReactNode }) {
  return <p className="ak-opening">{children}</p>;
}

/** Groen blok "Kort antwoord" met de tekst en maximaal 3 genummerde stappen. */
export function KortAntwoord({ children, stappen = [] }: { children: ReactNode; stappen?: ReactNode[] }) {
  return (
    <div className="ak-kort">
      <p className="ak-kort-titel">Kort antwoord</p>
      <Tekst>{children}</Tekst>
      {stappen.length > 0 && (
        <ol className="ak-kort-stappen">
          {stappen.slice(0, 3).map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      )}
    </div>
  );
}

/** Kaartjes met een icoon: 2 naast elkaar op de computer, 1 op de telefoon. */
export function Kaartjes({ items }: { items: { icoon: IcoonNaam; titel: ReactNode; tekst: ReactNode }[] }) {
  return (
    <ul className="ak-kaartjes">
      {items.map((k, i) => (
        <li key={i}>
          <span className="ak-icoon">{ICONEN[k.icoon] ?? ICONEN.schild}</span>
          <div>
            <p className="ak-kaartje-titel">{k.titel}</p>
            <Tekst>{k.tekst}</Tekst>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Grote genummerde stappen onder elkaar, met een lijntje ertussen. */
export function Stappen({ items }: { items: { titel: ReactNode; tekst: ReactNode }[] }) {
  return (
    <ol className="ak-stappen">
      {items.map((s, i) => (
        <li key={i}>
          <span className="ak-stap-nr" aria-hidden="true">{i + 1}</span>
          <div>
            <p className="ak-stap-titel">{s.titel}</p>
            <Tekst>{s.tekst}</Tekst>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Venster({ kant, titel, tekst }: { kant: 'rustig' | 'rood'; titel: ReactNode; tekst: ReactNode }) {
  return (
    <div className={`ak-venster ${kant}`}>
      <div className="ak-venster-balk" aria-hidden="true"><i /><i /><i /><span /></div>
      <div className="ak-venster-inhoud">
        <span className="ak-venster-icoon">{kant === 'rood' ? ICONEN.waarschuwing : ICONEN.schild}</span>
        <p className="ak-venster-titel">{titel}</p>
        <Tekst>{tekst}</Tekst>
      </div>
    </div>
  );
}

/** Twee getekende browservensters naast elkaar: links rustig, rechts rood. */
export function Vergelijk({ links, rechts, bijschrift }: { links: { titel: ReactNode; tekst: ReactNode }; rechts: { titel: ReactNode; tekst: ReactNode }; bijschrift?: ReactNode }) {
  return (
    <figure className="ak-vergelijk">
      <div className="ak-vergelijk-rij">
        <Venster kant="rustig" {...links} />
        <Venster kant="rood" {...rechts} />
      </div>
      {bijschrift && <figcaption>{bijschrift}</figcaption>}
    </figure>
  );
}

/** Bericht voor de webbouwer, in de vorm van een mailtje, met een knop "Kopieer bericht". */
export function Bericht({ children, onderwerp = 'Kun je dit voor me nakijken?' }: { children: ReactNode; onderwerp?: ReactNode }) {
  return (
    <div className="ak-bericht">
      <div className="ak-bericht-kop">
        <span className="ak-icoon klein">{ICONEN.mail}</span>
        <div>
          <p><span>Aan:</span> je webbouwer of hostingpartij</p>
          <p><span>Onderwerp:</span> {onderwerp}</p>
        </div>
      </div>
      <div className="ak-bericht-tekst"><Tekst>{children}</Tekst></div>
      <div className="ak-bericht-voet"><KopieerBericht /></div>
    </div>
  );
}

const CIJFERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

/** Het gekleurde cijfer van A tot F, met uitleg ernaast. */
export function Uitslag({ cijfer, tekst }: { cijfer: (typeof CIJFERS)[number]; tekst: ReactNode }) {
  return (
    <div className="ak-uitslag">
      <span className={`grade-pill g-${cijfer}`} role="img" aria-label={`Cijfer ${cijfer}`}>{cijfer}</span>
      <div><Tekst>{tekst}</Tekst></div>
    </div>
  );
}

/** Compact blok met één zin en het scanformulier, voor halverwege het artikel. */
export function ScanHalverwege({ children = 'Benieuwd hoe jouw eigen website ervoor staat? Doe de gratis scan, in een minuut weet je het.' }: { children?: ReactNode }) {
  return (
    <aside className="ak-scan" aria-label="Gratis scan">
      <p>{children}</p>
      <ScanForm notitie={false} />
    </aside>
  );
}

/** De gekleurde cijfers A tot F op een rij (voor het scanblok onderaan). */
export function CijferRij() {
  return (
    <div className="ak-cijferrij" role="img" aria-label="Cijfers van A (goed) tot F (slecht)">
      {CIJFERS.map((c) => <span key={c} className={`grade-pill g-${c}`} aria-hidden="true">{c}</span>)}
    </div>
  );
}

type Cijfer = (typeof CIJFERS)[number];

/** Gestapelde balk per groep met de verdeling A tot en met F, met een tabel eronder. Alleen voor echte metingen. */
export function CijferVerdeling({ titel, rijen, bron }: { titel: ReactNode; rijen: { naam: string; aantallen: Record<Cijfer, number> }[]; bron?: ReactNode }) {
  const rij = rijen.map((r) => {
    const n = CIJFERS.reduce((t, c) => t + r.aantallen[c], 0);
    return { ...r, delen: CIJFERS.map((c) => ({ c, pct: (r.aantallen[c] / n) * 100 })) };
  });
  return (
    <figure className="ak-grafiek">
      <p className="ak-grafiek-titel">{titel}</p>
      <div aria-hidden="true">
        {rij.map((r) => (
          <div key={r.naam} className="ak-verdeling">
            <span className="ak-grafiek-naam">{r.naam}</span>
            <div className="ak-verdeling-balk">
              {r.delen.filter((d) => d.pct > 0).map((d) => (
                <span key={d.c} className={`g-${d.c}`} style={{ flexGrow: d.pct }} title={`${r.naam}: ${Math.round(d.pct)}% krijgt een ${d.c}`}>{d.pct >= 8 && d.c}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <table>
        <thead><tr><th scope="col">Cijfer</th>{CIJFERS.map((c) => <th key={c} scope="col"><span className={`ak-stip g-${c}`} aria-hidden="true" />{c}</th>)}</tr></thead>
        <tbody>{rij.map((r) => <tr key={r.naam}><th scope="row">{r.naam}</th>{r.delen.map((d) => <td key={d.c}>{Math.round(d.pct)}%</td>)}</tr>)}</tbody>
      </table>
      {bron && <figcaption>{bron}</figcaption>}
    </figure>
  );
}

/** Liggende balken met een percentage per onderwerp. Alleen voor echte metingen. */
export function Balken({ titel, items, bron }: { titel: ReactNode; items: { naam: string; pct: number }[]; bron?: ReactNode }) {
  return (
    <figure className="ak-grafiek">
      <p className="ak-grafiek-titel">{titel}</p>
      <ul className="ak-balken">
        {items.map((b) => (
          <li key={b.naam} title={`${b.naam}: ${b.pct}%`}>
            <span className="ak-grafiek-naam">{b.naam}</span>
            <span className="ak-balk"><i style={{ width: `${b.pct}%` }} aria-hidden="true" /><strong>{b.pct}%</strong></span>
          </li>
        ))}
      </ul>
      {bron && <figcaption>{bron}</figcaption>}
    </figure>
  );
}
