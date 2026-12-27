import type { Metadata } from 'next';
import { BIJGEWERKT, SITE } from '@/lib/site';
import { AANBOD, euro, HERCONTROLE_DAGEN, verkoopAan } from '@/lib/aanbod';

export const metadata: Metadata = {
  title: 'Gebruiksvoorwaarden en disclaimer',
  description: 'De spelregels voor het gebruik van Hackwijzer, en waarom een scan geen garantie is dat je website veilig is.',
  alternates: { canonical: '/voorwaarden' },
};

export default function Page() {
  const verkoop = verkoopAan();
  return (
    <div className="wrap narrow page">
      <h1>Gebruiks&shy;voorwaarden en disclaimer</h1>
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
      <p>{verkoop ? '' : 'Hackwijzer is een gratis dienst. '}Voor zover de wet dat toestaat, zijn we niet aansprakelijk voor schade die ontstaat door het gebruik van Hackwijzer of doordat je op een rapport hebt vertrouwd, zoals schade door een hack, gegevensverlies of gemiste inkomsten. Ook zijn we niet aansprakelijk als de dienst tijdelijk niet beschikbaar is.</p>

      <h2>6. Bezwaar tegen een scan</h2>
      <p>Ben je eigenaar of beheerder van een website en wil je niet dat Hackwijzer die scant? Mail ons via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We zetten je domein dan, met alle subdomeinen, op een lijst die we nooit meer scannen.</p>

      <h2>7. Wijzigingen</h2>
      <p>We kunnen deze voorwaarden aanpassen, bijvoorbeeld als er betaalde diensten bijkomen. De nieuwste versie staat altijd op deze pagina.{!verkoop && ' Voor betaalde diensten gelden straks aanvullende voorwaarden.'}</p>

      {verkoop && <>
        <h2 id="betaald">Aanvullend voor de volledige check en bewaking</h2>
        <ul>
          <li><strong>Alleen je eigen website.</strong> Je bestelt alleen voor een website die van jou is of die je met toestemming van de eigenaar beheert, en je geeft ons toestemming om die te onderzoeken. De check start pas nadat je dat hebt bewezen, en stopt als het bewijs langer dan een week weg is. Je krijgt daar eerst een mail over.</li>
          <li><strong>Wat we doen.</strong> We lezen pagina&apos;s en zoeken op bekende adressen naar bestanden die openstaan. We loggen niet in, raden geen wachtwoorden, versturen geen formulieren en veranderen niets. Kleine servers merken soms even extra bezoek.</li>
          <li><strong>Volledige check.</strong> {euro(AANBOD.eenmalig.cent)} eenmalig. Vanaf de eerste check kun je {HERCONTROLE_DAGEN} dagen lang opnieuw controleren, hooguit zes keer per dag.</li>
          <li><strong>Gratis eerste maand bewaking.</strong> Die krijg je één keer per website bij de volledige check en gaat in bij je eerste check. Je krijgt dan de waarschuwingen en één automatische controle. Na een maand stopt dit vanzelf. Je betaalt er niets voor en je hoeft niet op te zeggen.</li>
          <li><strong>Bewaking per maand.</strong> {euro(AANBOD.maand.cent)} per maand, met elke maand een controle. Met je eerste betaling geef je toestemming om dit bedrag elke maand automatisch af te schrijven, tot je opzegt. Je zegt op in je account; je houdt toegang tot het einde van de betaalde maand.</li>
          <li><strong>Bewaking per jaar.</strong> {euro(AANBOD.jaar.cent)} per jaar, met elke twee weken een controle. Dit stopt na een jaar vanzelf en wordt niet automatisch verlengd.</li>
          <li><strong>Waarschuwingen.</strong> Bij bewaking mailen we als we een nieuw lek zien in software die op je site zichtbaar is, als je site niet bereikbaar lijkt, als je certificaat of domeinnaam bijna verloopt, als er iets vreemds op je voorpagina verschijnt en als we een nieuwe domeinnaam zien die op de jouwe lijkt. Dit is een hulpmiddel. We kunnen iets missen of te laat zien, soms melden we iets dat niet klopt, en een mail kan in je spam belanden. Je blijft zelf verantwoordelijk voor updates en verlenging.</li>
          <li><strong>Bedenktijd.</strong> Je kunt je aankoop binnen 14 dagen zonder reden <a href="/herroepen">ongedaan maken</a>. Je krijgt dan het hele bedrag binnen 14 dagen terug.</li>
          <li><strong>Stappenplannen en AI-opdrachten.</strong> Die zijn een hulpmiddel. Je bent zelf verantwoordelijk voor wijzigingen aan je website, ook als een AI-agent ze uitvoert. Maak altijd eerst een back-up.</li>
        </ul>
        <p>Alle prijzen zijn inclusief btw.</p>
      </>}

      <h2>8. Toepasselijk recht</h2>
      <p>Op deze voorwaarden is Nederlands recht van toepassing.</p>

      <p className="form-note">Laatst bijgewerkt: {BIJGEWERKT.voorwaarden}</p>
    </div>
  );
}
