import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { ScanForm } from '@/components/ScanForm';
import { Vergelijking } from '@/components/Vergelijking';
import { Icon, VoorbeeldRapport } from '@/components/HomeExtras';
import { ARTICLES } from '@/lib/articles';

const UITGELICHT = ['website-gehackt-controleren', 'meest-voorkomende-website-lekken', 'ssl-certificaat-en-https-uitleg'];

export const metadata: Metadata = { alternates: { canonical: '/' } };

const faq = [
  { v: 'Is de scan echt gratis?', a: 'Ja. Je hebt geen account nodig en we vragen geen betaalgegevens.' },
  { v: 'Breken jullie in op mijn website?', a: 'Nee. De gratis scan kijkt alleen naar wat iedere bezoeker ook ziet: het certificaat, de instellingen die je server meestuurt en de software die zichtbaar is. We proberen niets uit en veranderen niets.' },
  { v: 'Mag ik ook de website van iemand anders scannen?', a: 'De gratis scan ziet alleen openbare informatie, net als een browser. Het rapport is privé: alleen wie de link heeft, kan het zien.' },
  { v: 'Betekent een A dat mijn site niet gehackt kan worden?', a: 'Nee. Een A betekent dat de zichtbare basis goed op orde is. Wat achter de schermen gebeurt, zoals wachtwoorden of fouten in de code, kan een buitenscan niet zien.' },
];

export default function Home() {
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
  const controles = [
    { I: Icon.slot, t: 'Het slotje', u: 'Geldig certificaat en moderne versleuteling' },
    { I: Icon.wereld, t: 'Doorsturen naar https', u: 'Ook met en zonder www' },
    { I: Icon.server, t: 'Beveiligingsinstellingen', u: 'De headers die je server meestuurt' },
    { I: Icon.update, t: 'Verouderde software', u: 'WordPress, PHP en jQuery met bekende lekken' },
    { I: Icon.mail, t: 'Nepmail uit jouw naam', u: 'SPF en DMARC voor je domein' },
    { I: Icon.schild, t: 'Je domeinnaam', u: 'DNSSEC, CAA en een meldpunt' },
  ];
  const krijg = [
    ['Een cijfer van A tot F', 'In één oogopslag hoe je site ervoor staat.'],
    ['Wat je eerst aanpakt', 'Per punt hoeveel punten het oplevert, zodat je weet waar je begint.'],
    ['Uitleg in gewone taal', 'Wat het is, waarom het ertoe doet en wat je doet. Met een artikel als je meer wilt weten.'],
    ['Een bericht voor je webbouwer', 'Met één klik gekopieerd, inclusief de oplossing per punt. Of bewaar het rapport als pdf.'],
  ];
  const voorWie = [
    { I: Icon.persoon, t: 'Zzp’ers en kleine bedrijven', u: 'Geen IT-afdeling? Je hoort in gewone taal of het goed zit en wat je moet vragen.' },
    { I: Icon.winkel, t: 'Webwinkels', u: 'Klanten vullen bij jou hun gegevens in. Een fout slotje of oude software kost vertrouwen.' },
    { I: Icon.code, t: 'Webbouwers', u: 'Laat klanten zien hoe hun site ervoor staat, bij oplevering of in het onderhoudsgesprek.', link: '/voor-webbouwers' },
  ];
  return (
    <>
      <section className="h2-hero">
        <div className="wrap h2-hero-grid">
          <div>
            <p className="h2-kicker">Gratis website-veiligheidscheck</p>
            <h1>Is je website veilig? <span>Zie het in één minuut.</span></h1>
            <p className="h2-lead">Vul je webadres in. Je krijgt een cijfer van A tot F en per punt, in gewoon Nederlands, wat je eraan kunt doen.</p>
            <div id="scan" className="h2-form"><ScanForm autoFocus notitie={false} /></div>
            <ul className="h2-trust">
              <li><Icon.schild /> Gratis, zonder account</li>
              <li><Icon.slot /> Alleen wat iedere bezoeker ziet</li>
              <li><Icon.persoon /> Je rapport is privé</li>
            </ul>
          </div>
          <div className="h2-sample">
            <VoorbeeldRapport />
          </div>
        </div>
      </section>

      <section className="h2-band">
        <div className="wrap">
          <p className="h2-band-titel">Dit controleert de gratis scan</p>
          <ul className="h2-controles">
            {controles.map(({ I, t, u }) => (
              <li key={t}><span className="h2-ico"><I /></span><span><strong>{t}</strong><small>{u}</small></span></li>
            ))}
          </ul>
          <p className="h2-band-noot">Gebaseerd op openbare richtlijnen, zoals die van OWASP en Internet.nl. <Link href="/scanner">Zo scannen we</Link></p>
        </div>
      </section>

      <section className="wrap h2-sectie">
        <div className="h2-split">
          <div>
            <p className="h2-label">Wat je krijgt</p>
            <h2>Geen lijst vol vaktermen, maar een rapport waar je iets mee kunt</h2>
            <ol className="h2-krijg">
              {krijg.map(([t, u]) => <li key={t}><strong>{t}</strong><span>{u}</span></li>)}
            </ol>
            <p><Link href="/voorbeeld" className="btn btn-ghost">Bekijk een voorbeeldrapport</Link></p>
          </div>
          <div className="h2-schaal" aria-label="Wat betekent je cijfer?">
            <p className="h2-label">Wat betekent je cijfer?</p>
            {[['A', 'Goed op orde'], ['B', 'Kleine verbeterpunten'], ['C', 'Een paar dingen om aan te pakken'], ['D', 'Duidelijke zwakke plekken'], ['E', 'Serieuze problemen'], ['F', 'Direct actie nodig']].map(([g, t]) => (
              <div key={g} className="h2-schaal-rij"><span className={`grade-pill g-${g}`}>{g}</span><span>{t}</span></div>
            ))}
            <p className="form-note">Geen werkend slotje is altijd een F. Verouderde software is hooguit een D. <Link href="/scanner#cijfer">Zo tellen we</Link></p>
          </div>
        </div>
      </section>

      <section className="h2-grijs">
        <div className="wrap h2-sectie">
          <p className="h2-label">Voor wie</p>
          <h2>Voor iedereen met een website, zonder IT-afdeling</h2>
          <div className="h2-wie">
            {voorWie.map(({ I, t, u, link }) => (
              <div key={t} className="h2-wie-item">
                <span className="h2-ico"><I /></span>
                <div><h3>{t}</h3><p>{u}{link && <> <Link href={link}>Lees hoe dat werkt</Link></>}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap h2-sectie">
        <p className="h2-label">Gratis beginnen</p>
        <h2>Gratis scan of volledige check?</h2>
        <p className="h2-intro">De gratis scan kijkt naar de buitenkant, zoals elke bezoeker. De volledige check kijkt ook naar wat erachter zit, zoals lekke plugins en bestanden die openstaan. Die start binnenkort; omdat hij dieper kijkt, vragen we eerst een simpel bewijs dat de site van jou is.</p>
        <Vergelijking knoppen />
      </section>

      <section className="h2-grijs">
        <div className="wrap h2-sectie">
          <div className="h2-kop-rij">
            <div><p className="h2-label">Lezen</p><h2>Beveiliging in gewone taal</h2></div>
            <Link href="/artikelen" className="h2-alle">Alle {ARTICLES.length} artikelen →</Link>
          </div>
          <div className="h2-artikelen">
            {ARTICLES.filter((a) => UITGELICHT.includes(a.slug)).map((a) => (
              <Link key={a.slug} href={`/artikelen/${a.slug}`} className="h2-artikel">
                <h3>{a.kort}</h3>
                <p>{a.omschrijving}</p>
                <span className="more">Lees verder →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap h2-sectie h2-faq">
        <div className="h2-faq-in">
          <h2>Veelgestelde vragen</h2>
          {faq.map((f) => (<details key={f.v}><summary>{f.v}</summary><p>{f.a}</p></details>))}
        </div>
      </section>

      <section className="h2-slot">
        <div className="wrap">
          <h2>Weet in één minuut waar je staat</h2>
          <p>Gratis, zonder account, en we breken nergens in.</p>
          <div className="h2-form"><ScanForm naam="scan-onder" notitie={false} /></div>
          <p className="h2-disclaimer">Een goede score is geen garantie dat je website nooit gehackt kan worden. Zie het als een eerste gezondheidscheck. <Link href="/voorwaarden">Disclaimer</Link></p>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
    </>
  );
}
