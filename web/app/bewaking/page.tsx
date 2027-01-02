import type { Metadata } from 'next';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';
import { WachtlijstMini } from '@/components/WachtlijstMini';
import { AANBOD, euro, verkoopAan } from '@/lib/aanbod';

export const metadata: Metadata = {
  title: 'Website laten bewaken op lekken',
  description: 'Laat je website bewaken. Je krijgt een mail bij een nieuw lek, als je site offline is of als er iets vreemds op staat. Met uitleg wat je moet doen.',
  alternates: { canonical: '/bewaking' },
};

// Houd dit gelijk met wat worker/src/bewaking.js echt doet, en met de lijst op de voorpagina en in de veelgestelde vragen.
const mails: [string, string][] = [
  ['Een nieuw lek', 'in een plugin, thema of script dat we op je site zagen.'],
  ['Je site is offline,', 'of doet het weer. We kijken elke tien minuten.'],
  ['Iets vreemds op je voorpagina,', 'zoals een onbekend script, gokreclame of een doorverwijzing. Ook als Google je site als gevaarlijk aanmerkt.'],
  ['Een nieuwe domeinnaam die op de jouwe lijkt,', 'want daar kunnen oplichters een nepsite mee maken.'],
  ['Een certificaat dat bijna verloopt,', 'voordat bezoekers een waarschuwing zien.'],
  ['Een domeinnaam die afloopt', 'of als opgezegd te boek staat.'],
];

export default function Page() {
  const verkoop = verkoopAan();
  return (
    <div className="v3 var-a">
      <div className="wrap narrow page bw-pagina">
        <h1>Laat je website bewaken</h1>
        <p className="lead">Wij letten het hele jaar op je website. Gaat er iets mis, dan krijg je een mail waarin staat wat je moet doen.</p>

        <h2>Wanneer krijg je een mail?</h2>
        <ul className="bw-punten">{mails.map(([t, u]) => <li key={t}><strong>{t}</strong> {u}</li>)}</ul>

        <h2>Zo ziet een waarschuwing eruit</h2>
        {/* Zelfde tekst als de echte mail: waarschuwingMail() in worker/src/mail.js. De plugin is verzonnen. */}
        <figure className="bw-voorbeeld">
          <p className="bw-onderwerp"><span>Onderwerp</span> bakkerijvoorbeeld.nl: nieuw lek in Voorbeeldplugin</p>
          <div>
            <p className="bw-mailkop">Nieuw lek in software die je gebruikt</p>
            <p>Er is een lek bekend geworden in software die je gebruikt.</p>
            <p>Op bakkerijvoorbeeld.nl:</p>
            <p><strong>Voorbeeldplugin, versie 2.1</strong><br />Werk dit onderdeel bij naar de nieuwste versie.</p>
            <p>Maak eerst een back-up en werk daarna zo snel mogelijk bij. Doe je dat niet zelf, stuur deze mail dan door naar je webbouwer.</p>
          </div>
          <figcaption>Voorbeeld met een verzonnen bakkerij en plugin.</figcaption>
        </figure>

        <h2>Wat zit erin?</h2>
        <ol>
          <li><strong>We beginnen met een volledige check.</strong> Die zoekt ook naar lekke plugins, bestanden die openstaan en vergeten testsites.</li>
          <li><strong>Je krijgt een stappenplan per probleem,</strong> voor jouw systeem. Je volgt het zelf of stuurt het door naar je webbouwer.</li>
          <li><strong>Daarna controleren we elke twee weken opnieuw.</strong> Je krijgt een mail over wat er is veranderd. Betaal je per maand, dan doen we dat elke maand.</li>
        </ol>
        <p>De volledige check kijkt dieper dan de gratis scan. Daarom vragen we eerst een simpel bewijs dat de website van jou is.</p>

        <h2>Wat kost bewaking?</h2>
        <div className="bw-prijs">
          <h3>{AANBOD.jaar.naam}</h3>
          <p className="bw-bedrag"><strong>{euro(AANBOD.jaar.cent)}</strong> per jaar</p>
          <p>De volledige check van {euro(AANBOD.eenmalig.cent)} zit erbij.</p>
          {verkoop ? <Link href="/bestellen?product=jaar" className="btn btn-green">Bewaking bestellen</Link> : <WachtlijstMini interesse="maandelijks" plek="bwp" />}
          <p className="bw-klein">{!verkoop && 'Binnenkort te koop. Je zit nog nergens aan vast. '}Inclusief btw.</p>
          <p className="bw-klein bw-maand">Liever per maand? Dat kan voor {euro(AANBOD.maand.cent)}, na een volledige check.</p>
        </div>
        <p><Link href="/voorbeeld#vergelijking">Vergelijk bewaking met de gratis scan en de volledige check</Link></p>

        <h2>Hoe zeg je op?</h2>
        <p>Betaal je per jaar, dan stopt bewaking na dat jaar vanzelf. Betaal je per maand, dan zeg je op in je account wanneer je wilt. Je houdt bewaking tot het einde van de maand die je hebt betaald.</p>

        <div className="notice warn"><p><strong>Geen garantie.</strong> We kunnen iets missen of te laat zien. Je blijft zelf verantwoordelijk voor updates en verlenging. Zie de <Link href="/voorwaarden">voorwaarden en disclaimer</Link>.</p></div>

        <p>Staat je vraag er niet bij? Kijk bij de <Link href="/veelgestelde-vragen">veelgestelde vragen</Link>.</p>

        <div className="scan-box"><h2>Begin met de gratis scan</h2><p>Dan zie je meteen hoe je site er vandaag voor staat.</p><ScanForm /></div>
      </div>
    </div>
  );
}
