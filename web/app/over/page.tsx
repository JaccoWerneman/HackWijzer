import type { Metadata } from 'next';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';

export const metadata: Metadata = {
  title: 'Over Hackwijzer',
  description: 'Waarom Hackwijzer bestaat, wat we controleren en voor wie het is: een gratis website-veiligheidscheck in helder Nederlands.',
  alternates: { canonical: '/over' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Over Hackwijzer</h1>
      <h2>Waarom Hackwijzer bestaat</h2>
      <p>Veel kleine ondernemers en particulieren hebben wel een website, maar geen eigen IT-afdeling. Als je wilt weten of je site veilig is, kom je al snel uit bij Engelstalige tools vol ingewikkelde vaktermen. Hackwijzer maakt dat simpel: je vult een webadres in en krijgt binnen korte tijd een duidelijk veiligheidsrapport in normaal Nederlands, met een score van A tot en met F.</p>
      <h2>Wat we precies controleren</h2>
      <p>De gratis scan op Hackwijzer is een <strong>passieve check</strong>. Dat betekent dat we alleen kijken naar wat van buitenaf voor iedereen zichtbaar is, precies zoals een browser of bezoeker je site ziet. Denk aan het veiligheidscertificaat (het slotje), belangrijke serverinstellingen en aanwijzingen voor verouderde software. We breken nooit in en veranderen niets aan je website. <Link href="/scanner">Lees precies hoe we scannen</Link>.</p>
      <h2>Voor wie is Hackwijzer?</h2>
      <p>Voor iedereen met een website die zonder technisch gedoe wil weten waar hij aan toe is: van zzp&apos;ers, verenigingen en kleine webshops tot hobbyisten. Begrijp je zelf niets van servers? Geen probleem. Je kunt het rapport gewoon doorsturen naar je webbouwer of hostingpartij.</p>
      <h2>Eerlijk over wat een scan wél en niet kan</h2>
      <p>Een goede score op Hackwijzer betekent dat de zichtbare basis op orde is, maar het is <strong>geen 100% garantie</strong> dat een website nooit gehackt kan worden. Achter de schermen (zoals zwakke wachtwoorden of verborgen fouten in de code) kunnen we met een gratis buitenscan niet kijken. Zie Hackwijzer daarom als een handige eerste gezondheidscheck voor je site.</p>
      <div className="scan-box"><h2>Probeer het zelf</h2><ScanForm /></div>
    </div>
  );
}
