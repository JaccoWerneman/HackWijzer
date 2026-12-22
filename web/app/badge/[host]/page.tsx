import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ScanForm } from '@/components/ScanForm';
import { badgeHost, badgeStand } from '@/lib/badge';
import { BADGE_DAGEN, badgeDatum } from '@/lib/badge-beeld';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Wat betekent deze badge?',
  robots: { index: false, follow: true },
};

const UITLEG: Record<string, string> = {
  A: 'De beveiliging die je van buitenaf kunt zien, is goed op orde.',
  B: 'De beveiliging die je van buitenaf kunt zien, is grotendeels op orde. Er zijn nog kleine verbeterpunten.',
};

export default async function Page({ params }: { params: Promise<{ host: string }> }) {
  const host = badgeHost((await params).host);
  if (!host) notFound();
  const stand = await badgeStand(host);

  return (
    <div className="wrap narrow">
      {stand ? (
        <>
          <div className="report-head">
            <div className={`big-grade g-${stand.cijfer}`} aria-label={`Cijfer ${stand.cijfer}`}>{stand.cijfer}</div>
            <div>
              <h1>{host}</h1>
              <p>Gescand door Hackwijzer op {badgeDatum(stand.op)}</p>
            </div>
          </div>
          <p className="lead">{UITLEG[stand.cijfer]}</p>
          <h2>Wat hebben we bekeken?</h2>
          <p>Onder meer het slotje, de beveiligde verbinding, de instellingen van de server, zichtbare software en de bescherming tegen nepmail. Hackwijzer geeft daar een cijfer voor van A (goed) tot F (direct actie nodig). <Link href="/scanner">Zo scannen we</Link>.</p>
          <div className="notice warn"><p><strong>Geen garantie.</strong> We kijken alleen naar de buitenkant, op één moment. Een goed cijfer zegt niets over de betrouwbaarheid van het bedrijf en betekent niet dat een site niet gehackt kan worden.</p></div>
          <p className="form-note">Kwam je hier via een andere website dan {host}? Dan hoort deze badge niet bij die site.</p>
          <div className="scan-box"><h2>Hoe doet jouw website het?</h2><ScanForm /></div>
        </>
      ) : (
        <div className="page">
          <h1>Geen actueel cijfer voor {host}</h1>
          <p className="lead">We tonen op dit moment geen cijfer voor deze website. Dat zegt niet meteen iets over de beveiliging.</p>
          <p>Een badge toont alleen een cijfer als de laatste scan een A of B gaf en niet ouder is dan {BADGE_DAGEN} dagen. Misschien is de site dus al een tijd niet gescand, of zijn er punten die aandacht vragen.</p>
          <div className="scan-box"><h2>Is dit jouw website?</h2><p>Scan hem opnieuw. Met een A of B staat je cijfer binnen een uur weer op de badge.</p><ScanForm label="Scan opnieuw" start={host} /></div>
        </div>
      )}
      <p><Link href="/badge">Meer over de badge</Link></p>
    </div>
  );
}
