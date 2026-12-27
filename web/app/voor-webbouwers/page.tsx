import type { Metadata } from 'next';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';
import { BUREAU, euro } from '@/lib/aanbod';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Hackwijzer voor webbouwers en bureaus',
  description: 'Laat klanten in gewone taal zien hoe veilig hun website is. Gebruik Hackwijzer bij oplevering, in het onderhoudsgesprek en voor periodieke checks.',
  alternates: { canonical: '/voor-webbouwers' },
};

export default function Page() {
  const mail = `mailto:${SITE.email}?subject=${encodeURIComponent('Bureaupakket Hackwijzer')}&body=${encodeURIComponent('Hoi,\n\nIk ben webbouwer en wil graag op de hoogte blijven van het bureaupakket.\n\nAantal websites dat ik beheer (ongeveer): \n\nGroet,\n')}`;
  return (
    <div className="wrap narrow page">
      <h1>Hackwijzer voor webbouwers en bureaus</h1>
      <p className="lead">Je klanten vragen zelden naar beveiliging, tot het misgaat. Met Hackwijzer laat je in een minuut zien hoe een site ervoor staat, in taal die je klant begrijpt. Dat maakt het gesprek over onderhoud een stuk makkelijker.</p>

      <h2>Waarom zou je als webbouwer een scan gebruiken?</h2>
      <ul>
        <li><strong>Je klant begrijpt het meteen.</strong> Een cijfer van A tot F en per punt uitleg in gewoon Nederlands: wat het is, waarom het ertoe doet en wat eraan te doen is. Geen Engelstalige tool vol vakjargon die je eerst moet vertalen.</li>
        <li><strong>Je onderhoudscontract wordt zichtbaar.</strong> Updates, back-ups en instellingen zie je klant nooit. Een rapport met een goed cijfer wel.</li>
        <li><strong>Je ziet zelf snel wat er openstaat.</strong> Het slotje, doorsturen naar https, security headers, zichtbare en verouderde software, SPF, DMARC, DNSSEC en CAA, in één overzicht.</li>
        <li><strong>Het is passief.</strong> De gratis scan kijkt alleen naar wat iedere bezoeker ziet en breekt nergens in. Je kunt dus ook een site scannen voordat je eraan begint. <Link href="/scanner">Zo scannen we</Link>.</li>
      </ul>

      <h2>Wanneer gebruik je Hackwijzer?</h2>
      <ol>
        <li><strong>Bij een nieuwe klant of een overname.</strong> Scan de huidige site vóór het eerste gesprek. Dan weet je wat je aantreft en kun je gericht offreren.</li>
        <li><strong>Bij oplevering.</strong> Lever op met een A of B en stuur het rapport mee. Met de knop &quot;Bewaar als pdf&quot; heb je het netjes in je opleverdossier. In overleg met je klant kun je ook de <Link href="/badge">gratis badge</Link> met het cijfer op de site zetten.</li>
        <li><strong>In het onderhoudsgesprek.</strong> Scan opnieuw en laat de vergelijking met de vorige scan zien: hoeveel punten er zijn opgelost en wat het cijfer deed.</li>
        <li><strong>Periodiek.</strong> Een certificaat verloopt of een instelling verdwijnt na een update zonder dat iemand het merkt. Met een maandelijkse scan zie je dat. Verouderde plugins ziet de gratis scan niet; daar kijkt alleen de volledige check naar.</li>
      </ol>

      <h2>Wat staat er in het rapport?</h2>
      <p>Bekijk het <Link href="/voorbeeld">voorbeeldrapport</Link>. Per punt zie je hoeveel punten het oplossen oplevert, zodat je klant snapt waarom je met welk punt begint. Met één klik kopieer je een kant-en-klaar bericht met de belangrijkste punten en de oplossing, of je deelt de link: het rapport is privé en alleen te zien voor wie de link heeft.</p>
      <p>Wil je de achtergrond erbij voor je klant? Bij elk punt staat een link naar een uitlegartikel, zoals <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link>, <Link href="/artikelen/spf-dkim-dmarc-uitleg">SPF, DKIM en DMARC</Link> of <Link href="/artikelen/wordpress-website-beveiligen">WordPress beveiligen</Link>.</p>

      <h2>Wat kost het pakket voor webbouwers?</h2>
      <p><strong>{euro(BUREAU.cent)} per maand voor maximaal {BUREAU.sites} websites</strong>, inclusief btw. Dat is {euro(Math.round(BUREAU.cent / 1.21))} zonder btw. Het pakket is nog niet te koop. Dit zit er straks in:</p>
      <ul>
        <li><strong>Elke maand een volledige check</strong> van elke website, met een stappenplan per punt.</li>
        <li><strong>Een rapport met je eigen logo.</strong> Je klant krijgt een pdf in gewone taal met jouw naam, logo en contactgegevens: het cijfer, wat er is opgelost en wat aandacht vraagt. Technische details die niet op straat horen, laten we weg.</li>
        <li><strong>Al je klantsites in één overzicht,</strong> met het cijfer en het verloop per site.</li>
        <li><strong>Een mail als er iets misgaat:</strong> een nieuw lek in gebruikte software, een site die offline is, iets vreemds op de voorpagina, een nieuwe domeinnaam die op die van je klant lijkt, of een certificaat of domeinnaam die bijna verloopt.</li>
      </ul>
      <p>Voor elke website is een simpel bewijs nodig dat jij hem beheert. Beheer je meerdere sites en wil je meedenken of als eerste meedoen? <a href={mail}>Mail ons</a> en zet erbij hoeveel sites je ongeveer beheert.</p>

      <div className="notice warn"><p><strong>Eerlijk over wat een scan kan.</strong> De gratis scan kijkt alleen naar de buitenkant, op één moment. Een goed cijfer is geen garantie dat een site niet gehackt kan worden. Zie de <Link href="/voorwaarden">voorwaarden en disclaimer</Link>.</p></div>

      <div className="scan-box"><h2>Scan de site van een klant</h2><ScanForm /></div>
    </div>
  );
}
