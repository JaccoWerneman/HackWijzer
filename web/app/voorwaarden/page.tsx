import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Gebruiksvoorwaarden en disclaimer',
  description: 'De spelregels voor het gebruik van Hackwijzer, en waarom een scan geen garantie is dat je website veilig is.',
  alternates: { canonical: '/voorwaarden' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Gebruiksvoorwaarden en disclaimer</h1>
      <p>Deze voorwaarden gelden voor iedereen die hackwijzer.nl en de gratis scan gebruikt. Door een scan te starten ga je ermee akkoord. We hebben ze zo kort en duidelijk mogelijk gehouden.</p>

      <h2>1. Geen garantie (disclaimer)</h2>
      <div className="notice warn">
        <p><strong>Een scan van Hackwijzer is geen garantie dat een website veilig is.</strong> De gratis scan kijkt alleen naar wat op het moment van de scan van buitenaf zichtbaar is. Zwakke wachtwoorden, fouten in de code, problemen achter een inlogpagina en nieuwe lekken kunnen we niet zien. Ook een A betekent dus niet dat een website niet gehackt kan worden.</p>
      </div>
      <p>We doen ons best om de uitkomsten en uitleg juist te houden, maar kunnen niet garanderen dat ze altijd volledig, actueel of foutloos zijn. Een scan kan iets over het hoofd zien, en soms iets melden wat in jouw situatie geen probleem is. Gebruik het rapport als hulpmiddel, en laat belangrijke beslissingen over de beveiliging van je website controleren door je webbouwer, hostingpartij of een specialist.</p>

      <h2>2. Wat Hackwijzer doet</h2>
      <p>De gratis scan bekijkt alleen openbaar zichtbare informatie, op dezelfde manier als een gewone browser: het certificaat, de instellingen die de server meestuurt, zichtbare softwareversies en openbare DNS-gegevens. We breken nergens in en veranderen niets. Meer details lees je op de pagina <a href="/scanner">Hoe we scannen</a>.</p>

      <h2>3. Wat we van jou vragen</h2>
      <ul>
        <li>Gebruik Hackwijzer alleen voor eerlijke doelen, zoals het controleren van je eigen website of die van een klant of organisatie waarvoor je werkt.</li>
        <li>Gebruik de uitkomsten niet om een website aan te vallen, iemand te chanteren of een organisatie publiekelijk te beschadigen.</li>
        <li>Probeer niet om de grenzen van de scanner te omzeilen, bijvoorbeeld door massaal scans te starten of de dienst te overbelasten.</li>
      </ul>
      <p>We mogen scans weigeren of stoppen en de toegang beperken als we vermoeden dat Hackwijzer wordt misbruikt.</p>

      <h2>4. Rapporten</h2>
      <p>Een rapport is alleen te zien voor wie de persoonlijke link heeft. Deel je die link, dan kan de ontvanger het rapport ook bekijken. Rapporten staan niet in zoekmachines en worden na 90 dagen verwijderd. Gaf de laatste scan een A of B, dan zijn het webadres, het cijfer en de scandatum wel openbaar op te vragen via onze <a href="/badge">badge</a>. Wil je dat niet voor jouw website, mail ons dan.</p>
      <p>De badge mag je alleen gebruiken op de website die gescand is, en niet als keurmerk of bewijs dat een site veilig is.</p>

      <h2>5. Aansprakelijkheid</h2>
      <p>Hackwijzer is een gratis dienst. Voor zover de wet dat toestaat, zijn we niet aansprakelijk voor schade die ontstaat door het gebruik van Hackwijzer of doordat je op een rapport hebt vertrouwd, zoals schade door een hack, gegevensverlies of gemiste inkomsten. Ook zijn we niet aansprakelijk als de dienst tijdelijk niet beschikbaar is.</p>

      <h2>6. Bezwaar tegen een scan</h2>
      <p>Ben je eigenaar of beheerder van een website en wil je niet dat Hackwijzer die scant? Mail ons via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We zetten je domein dan op een lijst die we nooit meer scannen.</p>

      <h2>7. Wijzigingen</h2>
      <p>We kunnen deze voorwaarden aanpassen, bijvoorbeeld als er betaalde diensten bijkomen. De nieuwste versie staat altijd op deze pagina. Voor betaalde diensten gelden straks aanvullende voorwaarden.</p>

      <h2>8. Toepasselijk recht</h2>
      <p>Op deze voorwaarden is Nederlands recht van toepassing.</p>

      <p className="form-note">Laatst bijgewerkt: {SITE.bijgewerkt}</p>
    </div>
  );
}
