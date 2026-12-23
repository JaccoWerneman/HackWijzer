// Vergelijking gratis basisscan, volledige check en bewaking (het abonnement). Gebruikt op de voorpagina, op /voorbeeld en onder elk rapport.
// Houd de regels kloppend met wat het rapport echt doet: wat in elk gratis rapport zit, staat overal aangevinkt.
import Link from 'next/link';
import { AANBOD, euro, HERCONTROLE_DAGEN, JAAR_KORTING } from '@/lib/aanbod';
import { WachtlijstMini } from './WachtlijstMini';

export const PRIJS = { volledig: euro(AANBOD.eenmalig.cent), herstel: 'vanaf € 149', wachter: `${euro(AANBOD.maand.cent)} per maand` };

type Cel = boolean | string;
// [regel, gratis scan, volledige check, bewaking]. Een tekst komt in plaats van het vinkje.
const alles = (t: string): [string, Cel, Cel, Cel] => [t, true, true, true];
const betaald = (t: string): [string, Cel, Cel, Cel] => [t, false, true, true];
const MAAND = 'Eerste maand gratis';
const REGELS: [string, Cel, Cel, Cel][] = [
  alles('Cijfer van A tot F, met uitleg per punt'),
  alles('Slotje, https en beveiligingsinstellingen van je server'),
  alles('Verouderde software die van buiten zichtbaar is'),
  alles('Basiscontrole van je mail en domein (SPF, DMARC, DNSSEC)'),
  alles('Kant-en-klaar bericht voor je webbouwer en een pdf'),
  betaald('Bekende lekken in je plugins, thema en CMS (zoals WordPress)'),
  betaald('Gevoelige bestanden die per ongeluk openstaan, zoals back-ups'),
  betaald('Inlog- en beheerpagina’s die voor iedereen bereikbaar zijn'),
  betaald('Vergeten testsites en domeinnamen die op de jouwe lijken'),
  betaald('Je mailinstellingen volledig, ook DKIM'),
  betaald('Stappenplan per probleem voor jouw platform'),
  betaald('Kant-en-klare opdracht voor een AI-agent'),
  ['Zelf opnieuw controleren of het echt is opgelost', false, `${HERCONTROLE_DAGEN} dagen`, 'Doorlopend'],
  ['Automatisch opnieuw gecontroleerd, met een mail over wat er is veranderd', false, 'Eén keer', 'Elke maand of 2 weken'],
  ['Mail bij een nieuw lek in software die je gebruikt', false, MAAND, true],
  ['Mail als je site offline is of weer terug is', false, MAAND, true],
  ['Hackalarm: mail als er vreemde scripts, spam of een doorverwijzing op je site verschijnt', false, MAAND, true],
  ['Nepsite-alarm: mail bij een nieuwe domeinnaam die op de jouwe lijkt', false, MAAND, true],
  ['Mail als je certificaat of domeinnaam bijna verloopt', false, MAAND, true],
];

const Ja = () => <span className="vk ja" role="img" aria-label="zit erin">✓</span>;
const Vak = ({ v }: { v: Cel }) => (typeof v === 'string' ? <span className="vgl-tekst">{v}</span> : v ? <Ja /> : <Nee />);
const Nee = () => <span className="vk nee" role="img" aria-label="zit er niet in">–</span>;

export function Vergelijking({ knoppen = false, verkoop = false, bewakingVoorop = false }: { knoppen?: boolean; binnenkort?: boolean; /** staat de verkoop aan? */ verkoop?: boolean; /** bewaking als aanrader in plaats van de volledige check (voorpagina) */ bewakingVoorop?: boolean }) {
  const check = bewakingVoorop ? '' : ' pro';
  const abo = bewakingVoorop ? ' pro' : '';
  const badge = <span className="vgl-badge">{verkoop ? 'Aanrader' : 'Aanrader · binnenkort'}</span>;
  return (
    <>
    <div className="vgl" role="table" aria-label="Gratis scan, volledige check en bewaking vergeleken">
      <div className="vgl-rij vgl-kop" role="row">
        <span role="columnheader" className="vgl-regel">Wat je krijgt</span>
        <span role="columnheader" className="vgl-plan">
          <strong>Gratis scan</strong>
          <span className="vgl-prijs">€0</span>
          <span className="vgl-badge grijs">Nu beschikbaar</span>
        </span>
        <span role="columnheader" className={`vgl-plan${check}`}>
          <strong>Volledige check</strong>
          <span className="vgl-prijs">{PRIJS.volledig} <small>eenmalig</small></span>
          {!bewakingVoorop && badge}
        </span>
        <span role="columnheader" className={`vgl-plan${abo}`}>
          <strong>Bewaking</strong>
          {bewakingVoorop ? (
            <>
              <span className="vgl-prijs">{euro(AANBOD.jaar.cent)} <small>per jaar</small></span>
              <span className="vgl-of">of {euro(AANBOD.maand.cent)} per maand</span>
              {badge}
            </>
          ) : (
            <>
              <span className="vgl-prijs">{euro(AANBOD.maand.cent)} <small>per maand</small></span>
              <span className="vgl-of">of {euro(AANBOD.jaar.cent)} per jaar</span>
            </>
          )}
        </span>
      </div>
      {REGELS.map(([t, gratis, volledig, bewaking]) => (
        <div key={t} className={`vgl-rij${gratis ? '' : ' extra'}`} role="row">
          <span role="cell" className="vgl-regel">{t}</span>
          <span role="cell" className="vgl-cel"><Vak v={gratis} /></span>
          <span role="cell" className={`vgl-cel${check}`}><Vak v={volledig} /></span>
          <span role="cell" className={`vgl-cel${abo}`}><Vak v={bewaking} /></span>
        </div>
      ))}
      {knoppen && (
        <div className="vgl-rij vgl-voet" role="row">
          <span role="cell" className="vgl-regel" />
          <span role="cell" className="vgl-cel"><Link href="/#scan" className="btn btn-ghost">Start gratis scan</Link></span>
          <span role="cell" className={`vgl-cel${check}`}>{verkoop ? <Link href="/bestellen" className={`btn ${bewakingVoorop ? 'btn-ghost' : 'btn-green'}`}>Volledige check</Link> : <WachtlijstMini voorop={!bewakingVoorop} />}</span>
          <span role="cell" className={`vgl-cel${abo}`}>{verkoop ? <Link href="/bestellen?product=jaar" className={`btn ${bewakingVoorop ? 'btn-green' : 'btn-ghost'}`}>Bewaking</Link> : <WachtlijstMini interesse="maandelijks" voorop={bewakingVoorop} />}</span>
        </div>
      )}
    </div>
    <p className="form-note vgl-noot">Bij de <strong>volledige check</strong> zit de eerste maand bewaking gratis. Die start bij je eerste check en stopt vanzelf. <strong>Bewaking per maand</strong> start na een volledige check en is per maand opzegbaar. <strong>Bewaking per jaar</strong> is inclusief de volledige check, controleert elke twee weken en scheelt je {JAAR_KORTING}%.</p>
    </>
  );
}
