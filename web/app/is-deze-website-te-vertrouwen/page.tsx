import type { Metadata } from 'next';
import Link from 'next/link';
import { KortAntwoord, Stappen } from '@/components/artikel';
import { ScanForm } from '@/components/ScanForm';

export const metadata: Metadata = {
  title: 'Is deze website te vertrouwen? Checklist',
  description: 'Twijfel je aan een website of webshop? Controleer in een paar minuten of de verkoper betrouwbaar lijkt, en lees wat je doet als je al betaald hebt.',
  alternates: { canonical: '/is-deze-website-te-vertrouwen' },
};

// Alleen uitleg en links: we geven hier bewust geen cijfer of oordeel over een site.
const POLITIE = 'https://www.politie.nl/aangifte-of-melding-doen/controleer-handelspartij.html';

function Uit({ href, children }: { href: string; children: string }) {
  return <a href={href} rel="noopener">{children}</a>;
}

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Is deze website te vertrouwen?</h1>
      <p className="lead">Je wilt iets kopen of je gegevens invullen, maar je twijfelt. Met deze controles kom je in een paar minuten een heel eind.</p>

      <KortAntwoord stappen={[
        'Zoek het webadres op bij de politie.',
        'Controleer het KvK-nummer en het adres.',
        'Zoek ervaringen van anderen, buiten de site zelf.',
      ]}>
        Of een website te vertrouwen is, zie je niet aan het slotje of aan hoe mooi hij eruitziet. Kijk wie erachter zit. Klopt er iets niet, betaal dan niet.
      </KortAntwoord>
      <p><a className="btn btn-green" href={POLITIE} rel="noopener">Naar de verkoperscheck van de politie</a></p>
      <p className="form-note">Je zoekt daar op webadres, rekeningnummer, telefoonnummer of e-mailadres. Geen melding betekent niet dat de verkoper eerlijk is: een nieuwe nepwinkel staat er vaak nog niet bij.</p>

      <h2 id="controleren">Hoe controleer je een webshop?</h2>
      <Stappen items={[
        { titel: 'Lees het webadres letter voor letter', tekst: 'Oplichters maken bekende winkels na, met een adres dat er bijna hetzelfde uitziet. Kwam je binnen via een advertentie of een berichtje? Typ het adres van de winkel dan zelf in.' },
        { titel: 'Kijk of de prijs kan kloppen', tekst: 'Is alles veel goedkoper dan bij andere winkels? Dan is dat een waarschuwing, zeker als je ook nog snel moet beslissen.' },
        { titel: 'Zoek het bedrijf op', tekst: <p>Op de site horen een adres, een telefoonnummer, een e-mailadres en een KvK-nummer te staan. Zoek het nummer op in het <Uit href="https://www.kvk.nl/zoeken/">Handelsregister</Uit> en kijk of naam en adres hetzelfde zijn. Let op: een oplichter kan het nummer van een ander bedrijf gebruiken.</p> },
        { titel: 'Klik op het keurmerk', tekst: 'Een logo is zo gekopieerd. Zoek de winkel daarom op bij het keurmerk zelf. Staat hij daar niet tussen, dan is het logo niets waard.' },
        { titel: 'Zoek ervaringen van anderen', tekst: 'Zoek op het webadres tussen aanhalingstekens, bijvoorbeeld "www.voorbeeld.nl". Vind je niets, of alleen lof op de site zelf? Wees dan voorzichtig.' },
        { titel: 'Kijk hoe je kunt betalen', tekst: 'Met een creditcard, PayPal of achteraf betalen sta je sterker als er niets wordt geleverd. Moet je vooraf geld overmaken naar een buitenlandse rekening? Doe het niet. Dat een site iDEAL heeft, zegt niet dat hij eerlijk is.' },
      ]} />
      <p>Kreeg je een link in een mail, sms of appje? Klik er niet op, maar plak hem eerst in <Uit href="https://checkjelinkje.nl">Checkjelinkje</Uit>. Ook daar geldt: geen waarschuwing is geen garantie.</p>

      <h2 id="slotje">Is een website met een slotje veilig?</h2>
      <p>Het slotje betekent dat niemand kan meelezen terwijl je iets invult. Het zegt niet wie de gegevens krijgt. Een nepwinkel kan dus gewoon een slotje hebben.</p>
      <div className="notice warn"><p><strong>Ook ons cijfer is geen koopadvies.</strong> De scan van Hackwijzer kijkt naar de techniek van een site. Een nepwinkel kan een A krijgen, en een eerlijke winkel een D.</p></div>

      <h2 id="betaald">Wat doe je als je al betaald hebt?</h2>
      <Stappen items={[
        { titel: 'Bel meteen je bank', tekst: 'Soms kan de bank de betaling nog tegenhouden. Heb je ook een wachtwoord, pincode of kaartgegevens ingevuld? Vertel dat er dan bij.' },
        { titel: 'Vraag je geld terug', tekst: 'Betaalde je met creditcard, PayPal of Klarna? Meld het daar, want zij hebben een regeling voor kopers. Bij iDEAL of een gewone overschrijving krijg je het geld meestal niet van je bank terug.' },
        { titel: 'Bewaar je bewijs', tekst: 'Maak schermafbeeldingen van de site, je bestelling, de betaling en de berichten. Een nepwinkel kan zomaar offline gaan.' },
        { titel: 'Doe aangifte en meld het', tekst: <p>Doe aangifte bij de <Uit href="https://www.politie.nl/aangifte-of-melding-doen">politie</Uit> en meld het bij de <Uit href="https://www.fraudehelpdesk.nl">Fraudehelpdesk</Uit>. Daarmee help je ook de volgende koper.</p> },
        { titel: 'Verander je wachtwoord', tekst: 'Maakte je een account aan met een wachtwoord dat je vaker gebruikt? Verander het dan overal waar je het gebruikt.' },
      ]} />

      <p className="form-note">Deze checklist is gemaakt met informatie van de <Uit href="https://www.politie.nl/informatie/waaraan-kan-ik-zien-of-een-webwinkel-betrouwbaar-is.html">politie</Uit>, de <Uit href="https://www.kvk.nl/veilig-zakendoen/geld-kwijt-en-niets-ontvangen-zo-herken-je-een-nepwebshop/">KvK</Uit> en de <Uit href="https://www.consumentenbond.nl/betaalrekening/geld-terug-na-oplichting">Consumentenbond</Uit>. Hij helpt je kiezen, maar geeft geen zekerheid. Bijgewerkt op 25 december 2026.</p>

      <div className="scan-box">
        <h2>Heb je zelf een website?</h2>
        <p>Dan kun je gratis bekijken hoe goed de beveiliging geregeld is. <Link href="/scanner">Zo scannen we</Link>.</p>
        <ScanForm />
      </div>
    </div>
  );
}
