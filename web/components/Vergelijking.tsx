// Vergelijking gratis basisscan, volledige check en bewaking (het abonnement). Gebruikt op de voorpagina, op /voorbeeld en onder elk rapport.
// Houd de regels kloppend met wat het rapport echt doet: wat in elk gratis rapport zit, staat overal aangevinkt.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { AANBOD, euro, HERCONTROLE_DAGEN, JAAR_KORTING } from '@/lib/aanbod';
import { WachtlijstMini } from './WachtlijstMini';

export const PRIJS = { volledig: euro(AANBOD.eenmalig.cent), herstel: 'vanaf € 149', bewaking: `${euro(AANBOD.jaar.cent)} per jaar, of ${euro(AANBOD.maand.cent)} per maand na een volledige check` };

type Cel = boolean | string;
// [regel, gratis scan, volledige check, bewaking]. Een tekst komt in plaats van het vinkje.
const alles = (t: string): [string, Cel, Cel, Cel] => [t, true, true, true];
const betaald = (t: string): [string, Cel, Cel, Cel] => [t, false, true, true];
const MAAND = 'Eerste maand gratis';
const EENMALIG = 'Eén keer';
const ELKE = 'Elke 2 weken, of elke maand als je per maand betaalt';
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
  ['Automatisch opnieuw gecontroleerd, met een mail over wat er is veranderd', false, EENMALIG, ELKE],
  ['Mail bij een nieuw lek in software die je gebruikt', false, MAAND, true],
  ['Mail als je site offline is of weer terug is', false, MAAND, true],
  ['Hackalarm: mail als er vreemde scripts, spam of een doorverwijzing op je site verschijnt', false, MAAND, true],
  ['Nepsite-alarm: mail bij een nieuwe domeinnaam die op de jouwe lijkt', false, MAAND, true],
  ['Mail als je certificaat of domeinnaam bijna verloopt', false, MAAND, true],
];

// Voor de voorpagina: dezelfde beloftes, samengevat. De hele lijst staat op /voorbeeld en onder elk rapport.
const KORT: [string, Cel, Cel, Cel][] = [
  alles('Cijfer van A tot F, met uitleg per punt'),
  alles('Slotje, instellingen, zichtbare software, mail en domein'),
  betaald('Bekende lekken in je plugins, thema en CMS (zoals WordPress)'),
  betaald('Openstaande bestanden, beheerpagina’s en vergeten testsites'),
  betaald('Stappenplan per probleem voor jouw platform'),
  ['Automatisch opnieuw gecontroleerd', false, EENMALIG, ELKE],
  ['Mail bij een nieuw lek, storing, hack of nepsite', false, MAAND, true],
];

// Op de telefoon staan de pakketten onder elkaar. Per pakket alleen wat erbij komt ten opzichte van het vorige.
type Regels = typeof REGELS;
const metTekst = (t: string, v: Cel) => (typeof v === 'string' ? `${t}: ${v.toLowerCase()}` : t);
function extraVolledig(regels: Regels) {
  // De proefmaand bewaking is één voordeel, dus ook één regel: niet elke soort mail apart.
  const proef = (v: Cel) => v === MAAND || v === EENMALIG;
  return [
    ...regels.filter(([, gratis, volledig]) => volledig && !gratis && !proef(volledig)).map(([t, , v]) => metTekst(t, v)),
    'Eerste maand bewaking gratis, met één automatische controle. Stopt vanzelf.',
  ];
}
const extraBewaking = (regels: Regels) => regels.filter(([, , volledig, bewaking]) => bewaking !== volledig).map(([t, , , v]) => metTekst(t, v));

const Ja = () => <span className="vk ja" role="img" aria-label="zit erin">✓</span>;
const Vak = ({ v }: { v: Cel }) => (typeof v === 'string' ? <span className="vgl-tekst">{v}</span> : v ? <Ja /> : <Nee />);
const Nee = () => <span className="vk nee" role="img" aria-label="zit er niet in">–</span>;

function Pakket({ naam, prijs, per, vooraf, punten, onder, knop, pro = false }: { naam: string; prijs: string; per?: string; vooraf?: string; punten: string[]; onder?: string; knop?: ReactNode; pro?: boolean }) {
  return (
    <section className={`vgl-pakket${pro ? ' pro' : ''}`} aria-label={naam}>
      <div className="vgl-pakket-kop">
        <p className="vgl-pakket-naam">{naam}{pro && <span className="vgl-badge">Aanrader</span>}</p>
        <p className="vgl-pakket-prijs"><strong>{prijs}</strong>{per && ` ${per}`}</p>
      </div>
      {vooraf && <p className="vgl-pakket-vooraf">{vooraf}</p>}
      <ul>{punten.map((p) => <li key={p}>{p}</li>)}</ul>
      {onder && <p className="vgl-pakket-vooraf">{onder}</p>}
      {knop}
    </section>
  );
}

export function Vergelijking({ knoppen = false, verkoop = false, kort = false }: { knoppen?: boolean; binnenkort?: boolean; /** staat de verkoop aan? */ verkoop?: boolean; /** samengevatte lijst voor de voorpagina */ kort?: boolean }) {
  const regels = kort ? KORT : REGELS;
  return (
    <div id="vergelijking" className="vgl-blok">
    <div className="vgl vgl-tabel" role="table" aria-label="Gratis scan, volledige check en bewaking vergeleken">
      <div className="vgl-rij vgl-kop" role="row">
        <span role="columnheader" className="vgl-regel">Wat je krijgt</span>
        <span role="columnheader" className="vgl-plan">
          <strong>Gratis scan</strong>
          <span className="vgl-prijs">€ 0</span>
          <span className="vgl-badge grijs">Nu beschikbaar</span>
        </span>
        <span role="columnheader" className="vgl-plan">
          <strong>Volledige check</strong>
          <span className="vgl-prijs">{PRIJS.volledig} <small>eenmalig</small></span>
        </span>
        <span role="columnheader" className="vgl-plan pro">
          <strong>Bewaking</strong>
          <span className="vgl-prijs">{euro(AANBOD.jaar.cent)} <small>per jaar</small></span>
          <span className="vgl-of">of {euro(AANBOD.maand.cent)} per maand</span>
          <span className="vgl-badge">{verkoop ? 'Aanrader' : 'Aanrader · binnenkort'}</span>
        </span>
      </div>
      {regels.map(([t, gratis, volledig, bewaking]) => (
        <div key={t} className={`vgl-rij${gratis ? '' : ' extra'}`} role="row">
          <span role="cell" className="vgl-regel">{t}</span>
          <span role="cell" className="vgl-cel"><Vak v={gratis} /></span>
          <span role="cell" className="vgl-cel"><Vak v={volledig} /></span>
          <span role="cell" className="vgl-cel pro"><Vak v={bewaking} /></span>
        </div>
      ))}
      {knoppen && (
        <div className="vgl-rij vgl-voet" role="row">
          <span role="cell" className="vgl-regel" />
          <span role="cell" className="vgl-cel"><Link href="/#scan" className="btn btn-ghost">Start gratis scan</Link></span>
          <span role="cell" className="vgl-cel">{verkoop ? <Link href="/bestellen" className="btn btn-ghost">Volledige check</Link> : <WachtlijstMini />}</span>
          <span role="cell" className="vgl-cel pro">{verkoop ? <Link href="/bestellen?product=jaar" className="btn btn-green">Bewaking</Link> : <WachtlijstMini interesse="maandelijks" />}</span>
        </div>
      )}
    </div>
    <div className="vgl vgl-stapel">
      <Pakket naam="Gratis scan" prijs="€ 0" punten={regels.filter(([, gratis]) => gratis).map(([t]) => t)}
        knop={knoppen && <Link href="/#scan" className="btn btn-ghost">Start gratis scan</Link>} />
      <Pakket naam="Volledige check" prijs={PRIJS.volledig} per="eenmalig" vooraf="Alles van de gratis scan, en ook:" punten={extraVolledig(regels)}
        knop={knoppen && (verkoop ? <Link href="/bestellen" className="btn btn-ghost">Volledige check</Link> : <WachtlijstMini plek="vgl-tel" />)} />
      <Pakket pro naam="Bewaking" prijs={euro(AANBOD.jaar.cent)} per="per jaar" vooraf="Alles van de volledige check, en ook:" punten={extraBewaking(regels)}
        onder={`Of ${euro(AANBOD.maand.cent)} per maand, na een volledige check.`}
        knop={knoppen && (verkoop ? <Link href="/bestellen?product=jaar" className="btn btn-green">Bewaking</Link> : <WachtlijstMini interesse="maandelijks" plek="vgl-tel" />)} />
    </div>
    {kort ? (
      <p className="form-note vgl-noot"><span className="breed">Bij de volledige check zit de eerste maand bewaking gratis. Die stopt vanzelf. </span><Link href="/voorbeeld#vergelijking">Bekijk alle verschillen</Link></p>
    ) : (
      <p className="form-note vgl-noot">Bij de <strong>volledige check</strong> zit de eerste maand bewaking gratis. Die start bij je eerste check en stopt vanzelf. <strong>Bewaking per maand</strong> start na een volledige check en is per maand opzegbaar. <strong>Bewaking per jaar</strong> is inclusief de volledige check, controleert elke twee weken en scheelt je {JAAR_KORTING}%.</p>
    )}
    </div>
  );
}
