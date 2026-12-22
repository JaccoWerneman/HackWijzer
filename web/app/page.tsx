import type { Metadata } from 'next';
import Link from 'next/link';
import { ArtikelKaart } from '@/components/ArtikelKaart';
import { SITE } from '@/lib/site';
import { ScanForm } from '@/components/ScanForm';
import { Vergelijking } from '@/components/Vergelijking';
import { HERCONTROLE_DAGEN, verkoopAan } from '@/lib/aanbod';
import { ARTICLES } from '@/lib/articles';
import { Illustratie, themaVan } from '@/lib/themas';

const UITGELICHT = ['website-gehackt-controleren', 'meest-voorkomende-website-lekken', 'ssl-certificaat-en-https-uitleg'];

export const metadata: Metadata = { alternates: { canonical: '/' } };

const faq = [
  { v: 'Is de scan echt gratis?', a: 'Ja. Je hebt geen account nodig en we vragen geen betaalgegevens.' },
  { v: 'Wanneer krijg ik een account?', a: 'Bij de volledige check of bewaking. Voor de gratis scan heb je geen account nodig.' },
  { v: 'Zit ik vast aan bewaking?', a: 'Nee. Per maand zeg je op wanneer je wilt. Betaal je per jaar, dan stopt het na dat jaar vanzelf.' },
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

function Rapport() {
  const regels: [string, string, string][] = [
    ['rood', 'Bezoekers worden niet automatisch naar de beveiligde versie (https) gestuurd.', '+15'],
    ['rood', 'WordPress 6.2 is verouderd en heeft bekende lekken.', '+15'],
    ['oranje', 'Geen DMARC: oplichters kunnen makkelijk mail uit jouw naam sturen.', '+5'],
    ['groen', 'Certificaat geldig tot 14 maart 2027.', ''],
  ];
  return (
    <figure className="v3-rapport">
      <div className="v3-rapport-kop">
        <span>Rapport</span><span>bakkerijvoorbeeld.nl</span><span>voorbeeld</span>
      </div>
      <div className="v3-rapport-cijfer">
        <span className="grade-pill g-D" aria-hidden="true">D</span>
        <div><strong>63 van de 100 punten</strong><br />Duidelijke zwakke plekken. Begin bovenaan.</div>
      </div>
      <ol className="v3-rapport-lijst">
        {regels.map(([k, t, p]) => (
          <li key={t} className={k}><span>{t}</span>{p && <em>{p} punten</em>}</li>
        ))}
      </ol>
      <figcaption>Per punt lees je waarom het belangrijk is en wat je doet, met een bericht dat je zo naar je webbouwer stuurt. <Link href="/voorbeeld">Bekijk het hele voorbeeld</Link></figcaption>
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
      <section className="v3-hero">
        <div className="wrap v3-hero-grid">
          <div>
            <h1>Hoe staat de beveiliging van je website <mark>ervoor?</mark></h1>
            <p className="v3-lead">Vul je webadres in. Hackwijzer bekijkt in ongeveer een minuut wat iedere bezoeker van je site kan zien, en geeft je een cijfer van A tot F. Per punt staat erbij wat je kunt doen.</p>
            <div id="scan" className="v3-form"><ScanForm autoFocus label="Scan starten" notitie={false} /></div>
            <p className="v3-klein">Gratis en zonder account. We proberen niet in te breken en veranderen niets aan je site.</p>
          </div>
          <div className="v3-hero-beeld">
            <Rapport />
          </div>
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
          <h2>De volledige check kijkt verder</h2>
          <p>De gratis scan ziet de buitenkant. De volledige check zoekt ook naar wat erachter zit. We vragen eerst een simpel bewijs dat de site van jou is, zodat niemand andermans site kan onderzoeken.{!verkoop && ' Hij is binnenkort te koop.'}</p>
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

      <section className="v3-band">
        <div className="wrap v3-sectie v3-twee">
          <div>
            <h2>Je site volgen in je eigen account</h2>
            <p>Bij de volledige check krijg je een account. Daar staan je websites en rapporten bij elkaar, vink je af wat je hebt gedaan en controleer je {HERCONTROLE_DAGEN} dagen lang opnieuw of het echt is opgelost.</p>
            <p>Met bewaking gaat dat vanzelf door. We controleren je site elke maand, of elke twee weken bij een jaarabonnement, en mailen je wat er is veranderd.</p>
            <p>Inloggen gaat met een link in je mail. Je hoeft geen wachtwoord te onthouden.</p>
          </div>
          <Verschil />
        </div>
      </section>

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Een mail als er tussendoor iets misgaat</h2>
          <p>Een lek of storing wacht niet op de volgende controle. Met bewaking letten we daarom ook tussendoor op.{!verkoop && ' Bewaking is binnenkort te koop.'}</p>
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

      <section className="wrap v3-sectie">
        <div className="v3-kolom-kop">
          <h2>Gratis scan, volledige check of bewaking</h2>
          <p>De gratis scan kijkt naar de buitenkant, zoals elke bezoeker. De volledige check kijkt ook naar wat erachter zit. Met bewaking doen we die check steeds opnieuw en waarschuwen we je tussendoor.{!verkoop && ' Die twee zijn binnenkort te koop.'}</p>
        </div>
        <Vergelijking knoppen verkoop={verkoop} />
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
          <p><strong>Webbouwers</strong> die klanten willen laten zien hoe hun site ervoor staat. Binnenkort ook met een rapport met je eigen logo. <Link href="/voor-webbouwers">Hoe dat werkt</Link></p>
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
