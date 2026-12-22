// Vergelijking gratis basisscan vs. volledige check. Gebruikt op de voorpagina, op /voorbeeld en onder elk rapport.
// Houd de regels kloppend met wat het rapport echt doet: wat in elk gratis rapport zit, staat bij beide aangevinkt.
import Link from 'next/link';
import { AANBOD, euro, HERCONTROLE_DAGEN } from '@/lib/aanbod';
import { WachtlijstMini } from './WachtlijstMini';

export const PRIJS = { volledig: euro(AANBOD.eenmalig.cent), herstel: 'vanaf € 149', wachter: `${euro(AANBOD.maand.cent)} per maand` };

// [regel, ook in de gratis scan?]
const REGELS: [string, boolean][] = [
  ['Cijfer van A tot F, met uitleg per punt', true],
  ['Slotje, https en beveiligingsinstellingen van je server', true],
  ['Verouderde software die van buiten zichtbaar is', true],
  ['Basiscontrole van je mail en domein (SPF, DMARC, DNSSEC)', true],
  ['Kant-en-klaar bericht voor je webbouwer en een pdf', true],
  ['Bekende lekken in je plugins, thema en CMS (zoals WordPress)', false],
  ['Gevoelige bestanden die per ongeluk openstaan, zoals back-ups', false],
  ['Inlog- en beheerpagina’s die voor iedereen bereikbaar zijn', false],
  ['Vergeten testsites en domeinnamen die op de jouwe lijken', false],
  ['Je mailinstellingen volledig, ook DKIM', false],
  ['Stappenplan per probleem voor jouw platform', false],
  ['Kant-en-klare opdracht voor een AI-agent', false],
  [`${HERCONTROLE_DAGEN} dagen opnieuw controleren of het echt is opgelost`, false],
];

const Ja = () => <span className="vk ja" role="img" aria-label="zit erin">✓</span>;
const Nee = () => <span className="vk nee" role="img" aria-label="zit er niet in">–</span>;

export function Vergelijking({ knoppen = false, verkoop = false }: { knoppen?: boolean; binnenkort?: boolean; /** staat de verkoop aan? */ verkoop?: boolean }) {
  return (
    <div className="vgl" role="table" aria-label="Gratis basisscan vergeleken met de volledige check">
      <div className="vgl-rij vgl-kop" role="row">
        <span role="columnheader" className="vgl-regel">Wat je krijgt</span>
        <span role="columnheader" className="vgl-plan">
          <strong>Gratis scan</strong>
          <span className="vgl-prijs">€0</span>
          <span className="vgl-badge grijs">Nu beschikbaar</span>
        </span>
        <span role="columnheader" className="vgl-plan pro">
          <strong>Volledige check</strong>
          <span className="vgl-prijs">{PRIJS.volledig} <small>eenmalig</small></span>
          <span className="vgl-badge">{verkoop ? 'Aanrader' : 'Aanrader · binnenkort'}</span>
        </span>
      </div>
      {REGELS.map(([t, gratis]) => (
        <div key={t} className={`vgl-rij${gratis ? '' : ' extra'}`} role="row">
          <span role="cell" className="vgl-regel">{t}</span>
          <span role="cell" className="vgl-cel">{gratis ? <Ja /> : <Nee />}</span>
          <span role="cell" className="vgl-cel pro"><Ja /></span>
        </div>
      ))}
      {knoppen && (
        <div className="vgl-rij vgl-voet" role="row">
          <span role="cell" className="vgl-regel" />
          <span role="cell" className="vgl-cel"><Link href="/#scan" className="btn btn-ghost">Start gratis scan</Link></span>
          <span role="cell" className="vgl-cel pro">{verkoop ? <Link href="/bestellen" className="btn btn-green">Volledige check</Link> : <WachtlijstMini />}</span>
        </div>
      )}
    </div>
  );
}
