import type { Metadata } from 'next';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';
import { BADGE_DAGEN, BADGE_MAAT, badgeSvg } from '@/lib/badge-beeld';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Gratis badge voor je website',
  description: 'Scoort je website een A of B? Zet de gratis badge van Hackwijzer op je site en laat bezoekers zien dat je aan je beveiliging werkt.',
  alternates: { canonical: '/badge' },
};

const voorbeeld = (cijfer: string) => `data:image/svg+xml,${encodeURIComponent(badgeSvg('bakkerijvoorbeeld.nl', { cijfer, op: new Date('2026-12-21T09:30:00Z') }))}`;

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Laat zien dat je website goed scoort</h1>
      <p className="lead">Krijgt je website een A of B van Hackwijzer? Dan mag je onze badge op je site zetten. Gratis, zonder account.</p>
      <div className="badge-voorbeelden">
        {['A', 'B'].map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c} src={voorbeeld(c)} alt={`Voorbeeld van de badge met cijfer ${c}`} width={BADGE_MAAT.breedte} height={BADGE_MAAT.hoogte} />
        ))}
      </div>

      <h2>Zo krijg je de badge</h2>
      <ol>
        <li><strong>Scan je website.</strong> Binnen een minuut zie je je cijfer.</li>
        <li><strong>Heb je een A of B?</strong> Dan staat de badge in je rapport. Klik op &quot;Kopieer code&quot;.</li>
        <li><strong>Plak de code op je site,</strong> bijvoorbeeld onderaan de pagina. In je rapport staat per stap hoe dat gaat in WordPress, Shopify en Wix. Beheert iemand anders je site? Met de knop &quot;Stuur naar mijn webbouwer&quot; staat er een mail met de code voor je klaar.</li>
      </ol>
      <div className="scan-box"><h2>Begin met de gratis scan</h2><ScanForm /></div>

      <h2>Wat gebeurt er als mijn cijfer verandert?</h2>
      <p>De badge toont altijd de uitslag van de laatste scan, met de datum erbij. Je hoeft de code dus nooit aan te passen.</p>
      <ul>
        <li><strong>Na {BADGE_DAGEN} dagen</strong> verdwijnt het cijfer, want dan is het te oud om nog iets te zeggen. Scan je site opnieuw en het komt terug.</li>
        <li><strong>Zakt je site onder een B?</strong> Dan laten we dat niet aan je bezoekers zien. De badge wordt een gewone link naar onze gratis check, tot je weer een A of B hebt.</li>
      </ul>

      <h2>Wat zien mijn bezoekers?</h2>
      <p>Alleen je webadres, het cijfer en de scandatum. Klikken ze op de badge, dan leggen we uit wat het cijfer betekent. Je rapport zelf blijft privé: daar verwijst de badge nooit naar.</p>
      <p>We plaatsen via de badge geen cookies en volgen je bezoekers niet. Hun browser haalt het plaatje wel bij ons op, net als bij elk ander plaatje van buiten je site. Meer staat in onze <Link href="/privacy">privacyverklaring</Link>.</p>

      <h2>Waar moet ik op letten?</h2>
      <ul>
        <li>De badge is geen keurmerk en geen garantie. Schrijf er dus niet bij dat je site &quot;veilig&quot; of &quot;goedgekeurd&quot; is.</li>
        <li>Gebruik de badge alleen op de website die gescand is.</li>
        <li>Je zit nergens aan vast. Haal de code weg en de badge is verdwenen.</li>
      </ul>
      <p>In de code staat <code>rel=&quot;nofollow&quot;</code>. Daarmee weet Google dat de link bij een badge hoort. Laat dat dus gewoon staan.</p>

      <h2>Bouw je websites voor anderen?</h2>
      <p>Zet de badge bij oplevering in de voettekst, dan ziet je klant meteen dat je de beveiliging hebt meegenomen. Overleg het wel even, want het is hun website. Lees ook <Link href="/voor-webbouwers">Hackwijzer voor webbouwers</Link>, of <a href={`mailto:${SITE.email}`}>mail ons</a> als je een vraag hebt.</p>
    </div>
  );
}
