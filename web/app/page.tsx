import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtikelKaart } from '@/components/ArtikelKaart';
import { SITE } from '@/lib/site';
import { ScanForm } from '@/components/ScanForm';
import { HeroGesplitst } from '@/components/HeroVoorpagina';
import { Vergelijking } from '@/components/Vergelijking';
import { WachtlijstMini } from '@/components/WachtlijstMini';
import { AANBOD, euro, verkoopAan } from '@/lib/aanbod';
import { ARTICLES } from '@/lib/articles';
import { Illustratie, themaVan } from '@/lib/themas';

const UITGELICHT = ['website-gehackt-controleren', 'meest-voorkomende-website-lekken', 'ssl-certificaat-en-https-uitleg'];

export const metadata: Metadata = { alternates: { canonical: '/' } };

// De andere vragen staan op /veelgestelde-vragen. Houd dit bij de vier die iemand heeft voordat hij scant of kiest.
const faq = [
  { v: 'Is de scan echt gratis?', a: 'Ja. Je hebt geen account nodig en we vragen geen betaalgegevens.' },
  { v: 'Breken jullie in op mijn website?', a: 'Nee. De gratis scan kijkt alleen naar wat iedere bezoeker ook ziet. We proberen niets uit en veranderen niets.' },
  { v: 'Betekent een A dat mijn site niet gehackt kan worden?', a: 'Nee. Een A betekent dat de zichtbare basis goed op orde is. Wat achter de schermen gebeurt, zoals wachtwoorden of fouten in de code, kan een buitenscan niet zien.' },
  { v: 'Zit ik vast aan bewaking?', a: 'Nee. Per maand zeg je op wanneer je wilt. Betaal je per jaar, dan stopt het na dat jaar vanzelf.' },
];

const controles: [string, string, string][] = [
  ['slotje', 'Het slotje', 'Is je certificaat geldig, en hoe lang nog?'],
  ['domein', 'Doorsturen naar https', 'Komt iedereen op de beveiligde versie uit?'],
  ['instellingen', 'Server\u00adinstellingen', 'Welke beveiliging staat aan, en wat ontbreekt?'],
  ['lekken', 'Zichtbare software', 'Draait je site op een verouderde versie?'],
  ['mail', 'Mail uit jouw naam', 'Is het moeilijk genoeg om die na te maken?'],
  ['testen', 'Je domein\u00adnaam', 'Is die goed beschermd tegen misbruik?'],
];

// Waarschuwingen bij bewaking. Houd dit gelijk met wat worker/src/bewaking.js echt doet.
const waarschuwingen: [string, string][] = [
  ['Een nieuw lek', 'in een plugin, thema of script dat we op je site zagen.'],
  ['Je site is offline', 'of doet het weer. We kijken elke tien minuten.'],
  ['Iets vreemds op je voorpagina', 'zoals een onbekend script, gokreclame of een doorverwijzing. Ook als Google je site als gevaarlijk aanmerkt.'],
  ['Een nieuwe domeinnaam die op de jouwe lijkt', 'waarmee oplichters een nepsite kunnen maken.'],
  ['Je certificaat verloopt', 'voordat bezoekers een waarschuwing zien.'],
  ['Je domeinnaam loopt af', 'of staat als opgezegd te boek.'],
];

const schaal: [string, string][] = [
  ['A', 'Goed op orde'], ['B', 'Kleine verbeterpunten'], ['C', 'Een paar dingen aanpakken'],
  ['D', 'Duidelijke zwakke plekken'], ['E', 'Serieuze problemen'], ['F', 'Direct actie nodig'],
];

export default function Home() {
  const verkoop = verkoopAan();
  const siteLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE.url}/#organisatie`, name: 'Hackwijzer', url: SITE.url, logo: `${SITE.url}/logo.png`, email: SITE.email },
      { '@type': 'WebSite', '@id': `${SITE.url}/#website`, name: 'Hackwijzer', url: SITE.url, inLanguage: 'nl-NL', publisher: { '@id': `${SITE.url}/#organisatie` } },
    ],
  };
  return (
    <div className="v3 var-a">
      <HeroGesplitst />

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Wat de gratis scan bekijkt</h2>
          <p>Zes onderdelen die van buitenaf zichtbaar zijn. <span className="breed">Per punt lees je wat je kunt doen, en hoeveel punten het oplevert. </span><Link href="/scanner">Precies hoe we scannen</Link></p>
        </div>
        <div className="v3-twee vp-scan">
          <ul className="v3-lijst">
            {controles.map(([th, t, u]) => (
              <li key={t} style={{ ['--tbg' as string]: themaVan(th).bg }}>
                <span className="v3-ill"><Illustratie thema={th} /></span>
                <h3>{t}</h3>
                <p className="breed">{u}</p>
              </li>
            ))}
          </ul>
          <div className="v3-label breed" role="img" aria-label="Cijfers van A (goed op orde) tot F (direct actie nodig)">
            {schaal.map(([g, t], i) => (
              <div key={g} className={`v3-pijl g-${g}`} style={{ width: `${52 + i * 9.5}%` }} aria-hidden="true"><b>{g}</b><span>{t}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section id="bewaking" className="v3-band bw-band">
        <div className="wrap v3-sectie">
          <div className="v3-twee bw">
            <div>
              <h2>Wij letten op je website, het hele jaar</h2>
              <p><span className="breed">Een scan laat zien hoe je site er vandaag voor staat. </span>Er kan elk moment een lek bekend worden in een plugin die je gebruikt. Met bewaking letten wij daarop, en mailen we je wat je moet doen.</p>
              <ul className="bw-punten">
                <li><strong>We beginnen met een volledige check.</strong><span className="breed"> Die zoekt ook naar lekke plugins, bestanden die openstaan en vergeten testsites.</span></li>
                <li><strong>Daarna elke twee weken opnieuw</strong> bij een jaarabonnement<span className="breed">, met een mail over wat er is veranderd</span>.</li>
                <li><strong>Een stappenplan per probleem</strong> voor jouw systeem<span className="breed">, dat je zelf volgt of doorstuurt naar je webbouwer</span>.</li>
              </ul>
            </div>
            <div className="bw-prijs">
              <h3>{AANBOD.jaar.naam}</h3>
              <p className="bw-bedrag"><strong>{euro(AANBOD.jaar.cent)}</strong> per jaar</p>
              <p><span className="breed">Dat is omgerekend {euro(Math.round(AANBOD.jaar.cent / 12))} per maand. </span>De volledige check van {euro(AANBOD.eenmalig.cent)} zit erbij.</p>
              {verkoop ? <Link href="/bestellen?product=jaar" className="btn btn-green">Bewaking bestellen</Link> : <WachtlijstMini interesse="maandelijks" plek="bw" />}
              <p className="bw-klein">{!verkoop && 'Binnenkort te koop. '}Stopt na een jaar vanzelf. Inclusief btw.</p>
              <p className="bw-klein bw-maand breed">Liever per maand? Dat kan voor {euro(AANBOD.maand.cent)}, na een volledige check. Je zegt op wanneer je wilt.</p>
            </div>
          </div>
          <div className="bw-mail">
            <h3>Tussendoor krijg je een mail bij</h3>
            <ul>{waarschuwingen.map(([t, u]) => <li key={t}><strong>{t}</strong> <span className="breed">{u}</span></li>)}</ul>
            <p><Link href="/bewaking">Meer over bewaking, met een voorbeeldmail</Link></p>
          </div>
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Gratis scan, volledige check of bewaking</h2>
          <p><span className="breed">Wil je het één keer goed laten nakijken? Dan kan de volledige check ook los. </span>{!verkoop && 'De volledige check en bewaking zijn binnenkort te koop.'}</p>
        </div>
        <Vergelijking knoppen kort verkoop={verkoop} />
      </section>

      <section className="wrap v3-sectie v3-twee">
        <div>
          <h2>Wie maakt Hackwijzer?</h2>
          <p>Hackwijzer is gemaakt door Jacco, een ondernemer die zelf meerdere websites bouwt en beheert. Hij wil laten zien hoe je site ervoor staat, in taal die je zonder IT-kennis begrijpt.</p>
          <p>Heb je een vraag of klopt er iets niet in je rapport? Mail naar <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. <Link href="/over">Meer over Hackwijzer</Link></p>
        </div>
        <div className="v3-voorwie breed">
          <h3>Voor wie</h3>
          <p><strong>Zzp’ers, kleine bedrijven en webwinkels</strong> zonder IT-afdeling, die willen weten of het goed zit.</p>
          <p><strong>Webbouwers</strong> die hun klanten willen laten zien hoe hun site ervoor staat. <Link href="/voor-webbouwers">Hoe dat werkt</Link></p>
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kop-rij">
          <h2>Veelgestelde vragen</h2>
          <Link href="/veelgestelde-vragen">Alle vragen</Link>
        </div>
        <div className="v3-faq vv-groep">
          {faq.map((f) => (<details key={f.v}><summary>{f.v}</summary><p className="vv-antwoord">{f.a}</p></details>))}
        </div>
      </section>

      <section className="v3-band vp-lezen">
        <div className="wrap v3-sectie">
          <div className="v3-kop-rij">
            <h2>Om verder te lezen</h2>
            <Link href="/artikelen">Alle {ARTICLES.length} artikelen</Link>
          </div>
          <div className="ak-kaarten">
            {UITGELICHT.map((slug) => ARTICLES.find((a) => a.slug === slug)).filter((a) => a !== undefined).map((a) => <ArtikelKaart key={a.slug} a={a} kop="h3" />)}
          </div>
        </div>
      </section>

      <section className="wrap v3-sectie v3-slot">
        <h2>Scan je website</h2>
        <div className="v3-form"><ScanForm label="Scan starten" notitie={false} /></div>
        <p className="v3-klein">Een goed cijfer is geen garantie dat je website nooit gehackt wordt. Zie het als een eerste controle. <Link href="/voorwaarden">Disclaimer</Link></p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
    </div>
  );
}
