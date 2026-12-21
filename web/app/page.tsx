import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { ScanForm } from '@/components/ScanForm';
import { Vergelijking } from '@/components/Vergelijking';
import { Icon, VoorbeeldRapport, VoorWie } from '@/components/HomeExtras';
import { ARTICLES } from '@/lib/articles';

const UITGELICHT = ['website-gehackt-controleren', 'meest-voorkomende-website-lekken', 'ssl-certificaat-en-https-uitleg', 'kosten-website-beveiligen-mkb'];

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
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
          <span className="eyebrow">Gratis website-veiligheidscheck</span>
          <h1>Is mijn website veilig?<br />Zie het in één minuut.</h1>
          <p className="lead">Vul je webadres in en krijg een score van A tot F, met per punt uitleg in helder Nederlands: waarom het belangrijk is en wat je eraan kunt doen.</p>
          <ScanForm autoFocus />
          <ul className="trust">
            <li>Geen account nodig</li>
            <li>We breken nergens in</li>
            <li>Je rapport blijft privé</li>
          </ul>
          </div>
          <VoorbeeldRapport />
        </div>
      </section>

      <section className="wrap">
        <h2>Gratis scan of volledige check?</h2>
        <p>Begin altijd met de gratis scan. Die laat in één minuut zien hoe je website er <strong>van buiten</strong> voor staat. Wil je ook weten wat erachter zit, zoals lekke plugins of bestanden die openstaan? Dan is er de volledige check.</p>
        <Vergelijking binnenkort />
        <p className="form-note">De volledige check start binnenkort. Na je gratis scan kun je je aanmelden, dan hoor je het als eerste. Voor de volledige check vragen we eerst een simpel bewijs dat de website van jou is.</p>

        <h2>Wat de gratis scan controleert</h2>
        <div className="cards four">
          <div className="card"><span className="card-ico"><Icon.slot /></span><h3>Het slotje</h3><p>Is je certificaat geldig, verloopt het niet binnenkort en gebruikt je server moderne versleuteling?</p></div>
          <div className="card"><span className="card-ico"><Icon.server /></span><h3>Serverinstellingen</h3><p>Stuurt je site bezoekers naar https en staan de belangrijkste beveiligingsinstellingen aan?</p></div>
          <div className="card"><span className="card-ico"><Icon.update /></span><h3>Verouderde software</h3><p>Zien we oude versies van bijvoorbeeld WordPress, PHP of jQuery waarvan de lekken bekend zijn?</p></div>
          <div className="card"><span className="card-ico"><Icon.mail /></span><h3>E-mail en domein</h3><p>Is je domein beschermd tegen nepmail uit jouw naam (SPF en DMARC) en staat DNSSEC aan?</p></div>
        </div>

        <h2>Zo werkt het</h2>
        <ol className="steps">
          <li><strong>Vul je webadres in.</strong><br />Geen account, geen gedoe.</li>
          <li><strong>Wij kijken van buitenaf.</strong><br />Precies zoals een bezoeker je site ziet. We breken nergens in.</li>
          <li><strong>Je krijgt een rapport.</strong><br />Een cijfer van A tot F en per punt wat je kunt doen. Stuur het gerust door naar je webbouwer.</li>
        </ol>

        <h2>Voor wie is Hackwijzer?</h2>
        <VoorWie />

        <h2>Wat betekent je score?</h2>
        <div className="grades" aria-hidden="true">
          {['A', 'B', 'C', 'D', 'E', 'F'].map((g) => <span key={g} className={`grade-pill g-${g}`}>{g}</span>)}
        </div>
        <p><strong>A</strong> is goed op orde, <strong>B</strong> heeft kleine verbeterpunten, <strong>C</strong> en <strong>D</strong> hebben duidelijke zwakke plekken, en bij <strong>E</strong> of <strong>F</strong> is er direct actie nodig. Een site zonder werkend slotje krijgt altijd een F. <Link href="/scanner">Lees precies hoe we scannen en tellen</Link>.</p>

        <h2>Lees meer</h2>
        <div className="cards">
          {ARTICLES.filter((a) => UITGELICHT.includes(a.slug)).map((a) => (
            <Link key={a.slug} href={`/artikelen/${a.slug}`} className="card">
              <h3>{a.kort}</h3>
              <p>{a.omschrijving}</p>
              <span className="more">Lees verder →</span>
            </Link>
          ))}
        </div>
        <p style={{ marginTop: '1rem' }}><Link href="/artikelen" className="btn btn-ghost">Bekijk alle {ARTICLES.length} artikelen →</Link></p>

        <h2>Veelgestelde vragen</h2>
        {faq.map((f) => (<div key={f.v}><h3>{f.v}</h3><p>{f.a}</p></div>))}

        <div className="notice"><p>Een goede score is geen garantie dat je website nooit gehackt kan worden. Zie Hackwijzer als een eerste gezondheidscheck. <Link href="/voorwaarden">Lees de disclaimer</Link>.</p></div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
    </>
  );
}
