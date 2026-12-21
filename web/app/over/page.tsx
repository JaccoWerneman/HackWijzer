import type { Metadata } from 'next';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Over Hackwijzer',
  description: 'Waarom Hackwijzer bestaat, wat we controleren en voor wie het is: een gratis website-veiligheidscheck in helder Nederlands.',
  alternates: { canonical: '/over' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'AboutPage', url: `${SITE.url}/over`,
        mainEntity: { '@type': 'Person', '@id': `${SITE.url}/over#maker`, name: SITE.eigenaar, url: `${SITE.url}/over`, worksFor: { '@id': `${SITE.url}/#organisatie` } },
      }) }} />
      <h1>Over Hackwijzer</h1>
      <h2>Waarom Hackwijzer bestaat</h2>
      <p>Veel kleine ondernemers en particulieren hebben wel een website, maar geen eigen IT-afdeling. Als je wilt weten of je site veilig is, kom je al snel uit bij Engelstalige tools vol ingewikkelde vaktermen. Hackwijzer maakt dat simpel: je vult een webadres in en krijgt binnen korte tijd een duidelijk veiligheidsrapport in normaal Nederlands, met een score van A tot en met F.</p>
      <h2>Wat we precies controleren</h2>
      <p>De gratis scan op Hackwijzer is een <strong>passieve check</strong>. Dat betekent dat we alleen kijken naar wat van buitenaf voor iedereen zichtbaar is, precies zoals een browser of bezoeker je site ziet. Denk aan het veiligheidscertificaat (het slotje), belangrijke serverinstellingen en aanwijzingen voor verouderde software. We breken nooit in en veranderen niets aan je website. <Link href="/scanner">Lees precies hoe we scannen</Link>.</p>
      <h2>Voor wie is Hackwijzer?</h2>
      <p>Voor iedereen met een website die zonder technisch gedoe wil weten waar hij aan toe is: van zzp&apos;ers, verenigingen en kleine webshops tot hobbyisten. Begrijp je zelf niets van servers? Geen probleem. Je kunt het rapport gewoon doorsturen naar je webbouwer of hostingpartij.</p>
      <h2 id="maker">Wie maakt Hackwijzer?</h2>
      <p>Hackwijzer is gemaakt door {SITE.eigenaar}, een ondernemer die zelf meerdere websites bouwt en beheert. Hackwijzer laat in gewone taal zien wat er van buitenaf zichtbaar is aan je website, en wat je eraan kunt doen.</p>
      <p>We breken nergens in: de gratis scan bekijkt alleen wat iedere bezoeker ook kan zien. En we beloven niet dat een site met een goed cijfer onkraakbaar is. Een scan is een eerste check, geen garantie.</p>
      <h2>Hoe we werken</h2>
      <ul>
        <li><strong>Gebaseerd op erkende standaarden.</strong> Wat de scanner controleert, volgt openbare richtlijnen, zoals die van OWASP (een open community voor webbeveiliging), Internet.nl en de makers van de software zelf.</li>
        <li><strong>Alleen feiten met een bron.</strong> In onze artikelen staat bij elk cijfer waar het vandaan komt, bijvoorbeeld het CBS, het NCSC, SIDN of Let&apos;s Encrypt. Bij elk artikel staat wanneer het voor het laatst is bijgewerkt.</li>
        <li><strong>Gewone taal.</strong> Bij elk probleem leggen we uit wat het is, waarom het ertoe doet en wat je kunt doen, met een tekst die je zo naar je webbouwer kunt sturen.</li>
        <li><strong>Geen bangmakerij.</strong> We zeggen eerlijk wanneer iets klein is, en wanneer je een specialist nodig hebt in plaats van een scan.</li>
      </ul>
      <p>Zie je een fout of iets wat beter kan? <Link href="/contact">Laat het ons weten</Link>.</p>
      <h2>Eerlijk over wat een scan wél en niet kan</h2>
      <p>Een goede score op Hackwijzer betekent dat de zichtbare basis op orde is, maar het is <strong>geen 100% garantie</strong> dat een website nooit gehackt kan worden. Achter de schermen (zoals zwakke wachtwoorden of verborgen fouten in de code) kunnen we met een gratis buitenscan niet kijken. Zie Hackwijzer daarom als een handige eerste gezondheidscheck voor je site.</p>
      <div className="scan-box"><h2>Probeer het zelf</h2><ScanForm /></div>
    </div>
  );
}
