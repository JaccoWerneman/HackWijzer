import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtikelKaart } from '@/components/ArtikelKaart';
import { SITE } from '@/lib/site';
import { ScanForm } from '@/components/ScanForm';
import { HeroGesplitst } from '@/components/HeroVoorpagina';
import { Vergelijking } from '@/components/Vergelijking';
import { WachtlijstMini } from '@/components/WachtlijstMini';
import { AANBOD, BUREAU, euro, HERCONTROLE_DAGEN, verkoopAan } from '@/lib/aanbod';
import { ARTICLES } from '@/lib/articles';
import { Illustratie, themaVan } from '@/lib/themas';

const UITGELICHT = ['website-gehackt-controleren', 'meest-voorkomende-website-lekken', 'ssl-certificaat-en-https-uitleg'];

export const metadata: Metadata = { alternates: { canonical: '/' } };

const faq = [
  { v: 'Is de scan echt gratis?', a: 'Ja. Je hebt geen account nodig en we vragen geen betaalgegevens.' },
  { v: 'Wanneer krijg ik een account?', a: 'Bij de volledige check of bewaking. Voor de gratis scan heb je geen account nodig.' },
  { v: 'Zit ik vast aan bewaking?', a: 'Nee. Per maand zeg je op wanneer je wilt. Betaal je per jaar, dan stopt het na dat jaar vanzelf. Ook de gratis eerste maand bij een volledige check stopt vanzelf.' },
  { v: 'Breken jullie in op mijn website?', a: 'Nee. De gratis scan kijkt alleen naar wat iedere bezoeker ook ziet: het certificaat, de instellingen die je server meestuurt en de software die zichtbaar is. We proberen niets uit en veranderen niets.' },
  { v: 'Mag ik ook de website van iemand anders scannen?', a: 'De gratis scan ziet alleen openbare informatie, net als een browser. Het rapport is privé: alleen wie de link heeft, kan het zien.' },
  { v: 'Betekent een A dat mijn site niet gehackt kan worden?', a: 'Nee. Een A betekent dat de zichtbare basis goed op orde is. Wat achter de schermen gebeurt, zoals wachtwoorden of fouten in de code, kan een buitenscan niet zien.' },
];

const controles: [string, string, string][] = [
  ['slotje', 'Het slotje', 'Is het certificaat geldig, voor welk adres, en hoe lang nog? Gebruikt je server nog oude versleuteling?'],
  ['domein', 'Doorsturen naar https', 'Komt iemand die http:// of www intikt netjes op de beveiligde versie uit?'],
  ['instellingen', 'Serverinstellingen', 'Welke beveiligingsinstellingen stuurt je server mee, en welke ontbreken?'],
  ['lekken', 'Zichtbare software', 'Laat je site zien welke versie van WordPress, PHP of jQuery hij draait, en is die verouderd?'],
  ['mail', 'Mail uit jouw naam', 'Staan SPF en DMARC goed, zodat oplichters minder makkelijk mail namens jou sturen?'],
  ['testen', 'Je domeinnaam', 'DNSSEC, een CAA-record en een security.txt waar mensen een lek kunnen melden.'],
];

// Wat de volledige check toevoegt. Houd dit gelijk met wat worker/src/diep.js echt doet.
const dieper: [string, string, string][] = [
  ['lekken', 'Lekke plugins', 'We leggen je plugins, thema en scripts naast openbare lijsten met bekende lekken. Je ziet welke je moet bijwerken en naar welke versie.'],
  ['instellingen', 'Bestanden die openstaan', 'Staat er een back-up, wachtwoordbestand of logboek per ongeluk voor iedereen klaar? Dat zie je als eerste.'],
  ['domein', 'Vergeten testsites', 'Oude testversies en subdomeinen die je niet meer gebruikt, en domeinnamen die verdacht veel op de jouwe lijken.'],
  ['testen', 'Een stappenplan dat past', 'Per probleem de stappen voor jouw systeem, met hoelang het duurt. Of een kant-en-klare opdracht voor een AI-agent.'],
];

// Waarschuwingen bij bewaking. Houd dit gelijk met wat worker/src/bewaking.js echt doet.
const tussendoor: [string, string, string][] = [
  ['lekken', 'Een nieuw lek', 'Wordt er een lek bekend in een plugin, thema of script dat we op je site zagen, dan mailen we je wat je moet doen. Meestal binnen een dag nadat het op de openbare lijsten staat.'],
  ['instellingen', 'Je site is offline', 'We kijken elke tien minuten of je site het doet. Zo niet, dan mailen we je, en nog een keer als hij terug is.'],
  ['testen', 'Er staat iets vreemds op je site', 'Elke dag bekijken we je voorpagina. Verschijnt er een onbekend script, reclame voor gokken of pillen, of een doorverwijzing naar een andere site, dan hoor je het. Ook als Google je site als gevaarlijk aanmerkt.'],
  ['domein', 'Een naam die op de jouwe lijkt', 'Oplichters maken soms een nepsite met bijna dezelfde naam. Zien we zo’n nieuwe domeinnaam, dan mailen we je.'],
  ['slotje', 'Je certificaat verloopt', 'Normaal verlengt het slotje zichzelf. Gebeurt dat niet, dan hoor je het voordat bezoekers een waarschuwing zien.'],
  ['domein', 'Je domeinnaam loopt af', 'Een mail als je domeinnaam bijna afloopt of als opgezegd te boek staat. Bij .nl is de einddatum niet openbaar en zien we alleen een opzegging.'],
];

const schaal: [string, string][] = [
  ['A', 'Goed op orde'], ['B', 'Kleine verbeterpunten'], ['C', 'Een paar dingen aanpakken'],
  ['D', 'Duidelijke zwakke plekken'], ['E', 'Serieuze problemen'], ['F', 'Direct actie nodig'],
];

function Verschil() {
  const regels: [string, string, string][] = [
    ['groen', 'Contact Form 7 is bijgewerkt en heeft geen bekend lek meer.', 'opgelost'],
    ['groen', 'Je back-upbestand staat niet meer open.', 'opgelost'],
    ['rood', 'Een plugin die je gebruikt heeft een nieuw bekend lek.', 'nieuw'],
    ['oranje', 'Je site laadt een script van een adres dat er eerst niet was.', 'gewijzigd'],
  ];
  return (
    <figure className="v3-rapport v3-verschil">
      <div className="v3-rapport-kop"><span>Mijn websites</span><span>bakkerijvoorbeeld.nl</span><span>voorbeeld</span></div>
      <div className="v3-rapport-cijfer">
        <span className="grade-pill g-B" aria-hidden="true">B</span>
        <div><strong>Van een D naar een B</strong><br />Sinds de vorige check is er dit veranderd.</div>
      </div>
      <ol className="v3-rapport-lijst">
        {regels.map(([k, t, w]) => <li key={t} className={k}><span>{t}</span><em>{w}</em></li>)}
      </ol>
    </figure>
  );
}

export default function Home() {
  const verkoop = verkoopAan();
  const siteLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE.url}/#organisatie`, name: 'Hackwijzer', url: SITE.url, logo: `${SITE.url}/logo.png`, email: SITE.email },
      { '@type': 'WebSite', '@id': `${SITE.url}/#website`, name: 'Hackwijzer', url: SITE.url, inLanguage: 'nl-NL', publisher: { '@id': `${SITE.url}/#organisatie` } },
    ],
  };
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.v, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <div className="v3 var-a">
      <HeroGesplitst />

      <section id="bewaking" className="v3-band bw-band">
        <div className="wrap v3-sectie v3-twee bw">
          <div>
            <h2>Wij letten op je website, het hele jaar</h2>
            <p>Een scan laat zien hoe je site er vandaag voor staat. Morgen kan er een lek bekend worden in een plugin die je gebruikt, of kan je site eruit liggen. Met bewaking letten wij daarop, en mailen we je wat je moet doen.</p>
            <ul className="bw-punten">
              <li><strong>Elke twee weken een volledige check</strong> bij een jaarabonnement, met een mail over wat er is veranderd.</li>
              <li><strong>Een mail als er iets misgaat,</strong> zoals een nieuw lek, een storing of iets vreemds op je voorpagina.</li>
              <li><strong>Een stappenplan per probleem</strong> voor jouw systeem, dat je zelf volgt of doorstuurt naar je webbouwer.</li>
            </ul>
          </div>
          <div className="bw-prijs">
            <h3>{AANBOD.jaar.naam}</h3>
            <p className="bw-bedrag"><strong>{euro(AANBOD.jaar.cent)}</strong> per jaar</p>
            <p>Dat is omgerekend {euro(Math.round(AANBOD.jaar.cent / 12))} per maand. De volledige check van {euro(AANBOD.eenmalig.cent)} zit erbij.</p>
            {verkoop ? <Link href="/bestellen?product=jaar" className="btn btn-green">Bewaking bestellen</Link> : <WachtlijstMini interesse="maandelijks" voorop plek="bw" />}
            <p className="bw-klein">{!verkoop && 'Binnenkort te koop. '}Stopt na een jaar vanzelf. Inclusief btw.</p>
            <p className="bw-klein bw-maand">Liever per maand? Dat kan voor {euro(AANBOD.maand.cent)}, na een volledige check. Je zegt op wanneer je wilt.</p>
          </div>
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Wanneer je van ons hoort</h2>
          <p>Een lek of storing wacht niet op de volgende controle. Met bewaking letten we daarom ook tussendoor op, en krijg je een mail als er iets misgaat.</p>
        </div>
        <ul className="v3-lijst">
          {tussendoor.map(([th, t, u]) => (
            <li key={t} style={{ ['--tbg' as string]: themaVan(th).bg, ['--tac' as string]: themaVan(th).ac }}>
              <span className="v3-ill"><Illustratie thema={th} /></span>
              <h3>{t}</h3>
              <p>{u}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="v3-band">
        <div className="wrap v3-sectie v3-twee">
          <div>
            <h2>Je site volgen in je eigen account</h2>
            <p>Met bewaking zie je in je account hoe je site ervoor staat en wat er sinds de vorige keer is veranderd. We controleren elke twee weken bij een jaarabonnement, en elke maand als je per maand betaalt.</p>
            <p>Je websites en rapporten staan bij elkaar en je vinkt af wat je hebt gedaan. Neem je alleen de volledige check, dan kun je {HERCONTROLE_DAGEN} dagen lang opnieuw controleren en krijg je de eerste maand bewaking erbij.</p>
            <p>Inloggen gaat met een link in je mail. Je hoeft geen wachtwoord te onthouden.</p>
          </div>
          <Verschil />
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Wat de gratis scan bekijkt</h2>
          <p>Zes onderdelen die van buitenaf zichtbaar zijn. Gebaseerd op openbare richtlijnen, zoals die van OWASP en Internet.nl. <Link href="/scanner">Precies hoe we scannen</Link></p>
        </div>
        <ul className="v3-lijst">
          {controles.map(([th, t, u]) => (
            <li key={t} style={{ ['--tbg' as string]: themaVan(th).bg, ['--tac' as string]: themaVan(th).ac }}>
              <span className="v3-ill"><Illustratie thema={th} /></span>
              <h3>{t}</h3>
              <p>{u}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="v3-band v3-band-cijfer">
        <div className="wrap v3-sectie v3-twee">
          <div>
            <h2>Een cijfer, en wat je ermee doet</h2>
            <p>Je begint met 100 punten. Elk probleem kost punten, de zwaarste het meest. Geen werkend slotje is altijd een F, zichtbaar verouderde software hooguit een D.</p>
            <p>Bij elk punt zie je hoeveel punten het oplevert als je het oplost. Zo weet je waar je begint. Het rapport kun je als pdf bewaren of met één klik als bericht naar je webbouwer sturen.</p>
            <p><Link href="/scanner#cijfer">Zo tellen we de punten</Link></p>
          </div>
          <div className="v3-label" role="img" aria-label="Cijfers van A (goed op orde) tot F (direct actie nodig)">
            {schaal.map(([g, t], i) => (
              <div key={g} className={`v3-pijl g-${g}`} style={{ width: `${52 + i * 9.5}%` }} aria-hidden="true"><b>{g}</b><span>{t}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Bewaking begint met een volledige check</h2>
          <p>De gratis scan ziet de buitenkant. De volledige check zoekt ook naar wat erachter zit. We vragen eerst een simpel bewijs dat de site van jou is, zodat niemand andermans site kan onderzoeken. Bij een jaar bewaking zit de check erbij. Je kunt hem ook los nemen, voor {euro(AANBOD.eenmalig.cent)}.</p>
        </div>
        <ul className="v3-lijst">
          {dieper.map(([th, t, u]) => (
            <li key={t} style={{ ['--tbg' as string]: themaVan(th).bg, ['--tac' as string]: themaVan(th).ac }}>
              <span className="v3-ill"><Illustratie thema={th} /></span>
              <h3>{t}</h3>
              <p>{u}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Gratis scan, volledige check of bewaking</h2>
          <p>De gratis scan kijkt naar de buitenkant, zoals elke bezoeker. Met bewaking doen we steeds opnieuw de volledige check, die ook kijkt naar wat erachter zit, en waarschuwen we je tussendoor. Wil je het één keer goed laten nakijken, dan kan de volledige check ook los.{!verkoop && ' Die twee zijn binnenkort te koop.'}</p>
        </div>
        <Vergelijking knoppen verkoop={verkoop} bewakingVoorop />
      </section>

      <section className="wrap v3-sectie v3-twee">
        <div>
          <h2>Wie maakt Hackwijzer?</h2>
          <p>Hackwijzer is gemaakt door Jacco, een ondernemer die zelf meerdere websites bouwt en beheert. Het idee is simpel: laten zien wat er van buitenaf zichtbaar is aan je website, in taal die je zonder IT-kennis begrijpt.</p>
          <p>Er zit geen callcenter of verkoopteam achter. Heb je een vraag of klopt er iets niet in je rapport? Mail naar <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
          <p><Link href="/over">Meer over Hackwijzer</Link></p>
        </div>
        <div className="v3-voorwie">
          <h3>Voor wie</h3>
          <p><strong>Zzp’ers en kleine bedrijven</strong> zonder IT-afdeling, die willen weten of het goed zit en wat ze hun webbouwer moeten vragen.</p>
          <p><strong>Webwinkels</strong>, waar klanten hun gegevens invullen en een fout slotje direct vertrouwen kost.</p>
          <p><strong>Webbouwers</strong> die klanten willen laten zien hoe hun site ervoor staat. Binnenkort ook met een rapport met je eigen logo: {euro(BUREAU.cent)} per maand voor maximaal {BUREAU.sites} websites. <Link href="/voor-webbouwers">Hoe dat werkt</Link></p>
        </div>
      </section>

      <section className="v3-band">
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

      <section className="wrap v3-sectie">
        <h2>Veelgestelde vragen</h2>
        <dl className="v3-faq">
          {faq.map((f) => (<div key={f.v}><dt>{f.v}</dt><dd>{f.a}</dd></div>))}
        </dl>
      </section>

      <section className="wrap v3-sectie v3-slot">
        <h2>Scan je website</h2>
        <div className="v3-form"><ScanForm label="Scan starten" notitie={false} /></div>
        <p className="v3-klein">Een goed cijfer is geen garantie dat je website nooit gehackt wordt. Zie het als een eerste controle. <Link href="/voorwaarden">Disclaimer</Link></p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
