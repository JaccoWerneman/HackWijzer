import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacyverklaring',
  description: 'Hoe Hackwijzer omgaat met je gegevens: geen tracking-cookies en zo min mogelijk opslag.',
  alternates: { canonical: '/privacy' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Privacyverklaring</h1>
      <h2>Kort samengevat</h2>
      <p>We houden het graag netjes en simpel. De gratis scan werkt <strong>zonder account</strong> en we gebruiken <strong>geen tracking-cookies</strong> of advertentienetwerken. We verzamelen alleen wat nodig is om de website te laten werken, je scan uit te voeren en te tellen hoeveel mensen de site bezoeken.</p>
      <h2>Wie is verantwoordelijk?</h2>
      <p>Hackwijzer is een initiatief van {SITE.eigenaar}. Je bereikt ons via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      <h2>Welke gegevens verwerken we?</h2>
      <ul>
        <li><strong>Het webadres dat je invult.</strong> Om de veiligheidscheck uit te voeren, stuurt onze server een gewoon bezoekverzoek naar dat adres. Het rapport slaan we op zodat je het via een persoonlijke link kunt bekijken en doorsturen. We bewaren rapporten <strong>90 dagen</strong>.</li>
        <li><strong>Een versleutelde code van je IP-adres.</strong> Om misbruik te voorkomen (bijvoorbeeld iemand die duizenden sites tegelijk wil scannen) bewaren we niet je IP-adres zelf, maar een onomkeerbare code ervan (een hash). Daarmee tellen we hoeveel scans er per uur vanaf één adres komen. Deze code bewaren we hooguit <strong>12 maanden</strong> in ons logboek.</li>
        <li><strong>Technische serverlogs.</strong> Zoals vrijwel elke website houdt onze hostingpartij kortstondig technische gegevens bij (zoals je IP-adres en tijdstip van bezoek) om misbruik, overbelasting en storingen te voorkomen.</li>
        <li><strong>Bezoekersaantallen.</strong> We tellen zelf hoeveel mensen Hackwijzer bezoeken, zonder cookies en zonder diensten als Google Analytics. Per bekeken pagina bewaren we welke pagina het was, het tijdstip, via welke site of campagne je binnenkwam, het land en of je een telefoon, tablet of computer gebruikt. Ook tellen we of er een scan of aanmelding volgde, zonder het webadres of e-mailadres erbij. Om niemand dubbel te tellen, maken we van je IP-adres en browsergegevens een code met een geheim dat elke dag verandert. Het IP-adres zelf slaan we hierbij niet op. Het geheim van een dag wissen we bij de eerste telling op een volgende dag. Daarna kunnen we de code niet meer aan jou koppelen en herkennen we je dus niet als je terugkomt. We bewaren deze tellingen <strong>24 maanden</strong>. Wil je niet meetellen? Zet dan in je browser &quot;Global Privacy Control&quot; of &quot;Do Not Track&quot; aan, dan slaan we je over.</li>
        <li><strong>Als je je aanmeldt voor de volledige check of een andere dienst.</strong> Dan bewaren we je e-mailadres, het webadres waarvoor je je aanmeldt en welke dienst je interesseert. We gebruiken dit alleen om je te laten weten wanneer die dienst beschikbaar is. We bewaren het tot je je afmeldt, en hooguit <strong>12 maanden</strong>. Vragen we je per mail om je aanmelding te bevestigen en doe je dat niet, dan wissen we je adres na <strong>7 dagen</strong>. Afmelden kan altijd met de link in die mail of met een mailtje.</li>
        <li><strong>Als je de gratis maandelijkse scan aanzet.</strong> Dan bewaren we je e-mailadres, het webadres, het laatste cijfer en wanneer je je aanmeldde en bevestigde. We scannen je site elke maand en mailen je alleen als het cijfer verandert. Vinkte je aan dat je ook wilt horen wanneer de volledige check te koop is, dan zetten we je daarvoor op de lijst van het punt hierboven. We bewaren dit tot je je afmeldt. Dat kan met de link in elke mail, en dan wissen we je aanmelding meteen. Bevestig je je aanmelding niet, dan verdwijnt die na <strong>7 dagen</strong>.</li>
          <li><strong>Als je een account hebt.</strong> Dan bewaren we je e-mailadres, je websites, de rapporten van je volledige checks, welke punten je hebt afgevinkt en wanneer en met welk soort apparaat je inlogde. Rapporten van volledige checks kun alleen jij zien en bewaren we hooguit <strong>2 jaar</strong>. Je kunt je account met alle rapporten zelf verwijderen. Kwam een mail aan jou niet aan, dan onthouden we dat <strong>30 dagen</strong>.</li>
          <li><strong>Als je iets bestelt.</strong> Dan bewaren we wat je bestelde, voor welke website, wanneer en voor welk bedrag. Bestelgegevens moeten we van de Belastingdienst <strong>7 jaar</strong> bewaren, ook als je je account verwijdert. Je e-mailadres halen we er dan af. Nooit betaalde bestellingen verdwijnen na 30 dagen.</li>
          <li><strong>Als je bewaking hebt.</strong> Dan bewaren we of je site bereikbaar was, tot wanneer je certificaat en domeinnaam geldig zijn en welke waarschuwingen je kreeg. We bekijken elke dag je voorpagina en onthouden van welke partijen er scripts op staan en welke reclamewoorden we zagen, niet de hele pagina. Ook bewaren we welke domeinnamen er op de jouwe lijken. Of die in gebruik zijn, vragen we op via openbare DNS-diensten. Opgeloste waarschuwingen verdwijnen na <strong>1 jaar</strong>. Om de einddatum van je domeinnaam op te zoeken, vragen we die naam op bij de beheerder van de extensie (bij .nl is dat SIDN). We kunnen het adres van je site ook laten controleren door Google (Web Risk), zonder je naam of e-mailadres. Waarschuwingsmails kun je in je account uitzetten.</li>
          <li><strong>Als je rapporten met je eigen logo maakt.</strong> Dan bewaren we je bedrijfsnaam, contactregel en logo, tot je ze weghaalt of je account verwijdert. Een bericht dat je op zo&apos;n rapport typt, bewaren we niet.</li>
          <li><strong>Wat de volledige check vindt.</strong> Vinden we een bestand dat openstaat, dan bewaren we alleen het adres en het soort bestand, nooit de inhoud. Om bekende lekken op te zoeken sturen we namen en versies van plugins en scripts naar openbare databanken (WordPress.org, WPVulnerability en OSV), zonder je webadres of e-mailadres.</li>
        <li><strong>Als je zegt of een rapport duidelijk was.</strong> Dan bewaren we je antwoord, bij welk rapport het hoort en eventueel je opmerking. Zet daar geen persoonlijke gegevens in. We gebruiken dit alleen om onze uitleg te verbeteren.</li>
        <li><strong>Als een website onze badge toont.</strong> De badge en de pagina erachter tonen alleen het webadres, het cijfer (A of B) en de scandatum, nooit het rapport zelf. Bezoek je een site met de badge, dan haalt je browser het plaatje bij ons op. Daarbij krijgt onze hostingpartij, zoals bij elk plaatje, je IP-adres te zien in de technische serverlogs. We plaatsen geen cookies en houden niet bij welke sites je bezoekt.</li>
        <li><strong>Als je ons mailt of het contactformulier invult.</strong> Dan gebruiken we je naam, je e-mailadres en wat je schrijft alleen om je te antwoorden. Een bericht via het formulier komt als mail bij ons binnen en staat niet in de database van de site. In ons logboek zetten we alleen het onderwerp dat je koos en de code van je IP-adres, tegen spam.</li>
      </ul>
      <p>De grondslag hiervoor is ons gerechtvaardigd belang: een werkende, veilige dienst leveren, misbruik voorkomen en zien of de site groeit. Voor je aanmeldingen is de grondslag je toestemming, die je altijd kunt intrekken. Voor je account en bestellingen is dat de overeenkomst die je met ons sluit.</p>
      <h2>Cookies</h2>
      <p>Hackwijzer plaatst <strong>geen</strong> tracking-cookies, advertentiecookies of socialmedia-cookies. Je hebt daarom ook geen vervelende cookiebanner nodig om ons te bezoeken. Log je in, dan zetten we twee functionele cookies: één die onthoudt dat jij het bent, en één waardoor het menu &quot;Mijn account&quot; toont. Ze verlopen na 30 dagen.</p>
      <h2>Delen met derden</h2>
      <p>We verkopen nooit gegevens aan anderen. Voor het draaien van de website en de scanner maken we gebruik van betrouwbare hosting- en databasepartijen: Vercel (website), Render (scanner), Resend (mail versturen), Cloudflare en Google (mail ontvangen) en Supabase (database, servers in de EU). Zij verwerken gegevens alleen om Hackwijzer technisch te laten draaien.</p>
      <h2>Jouw rechten</h2>
      <p>Wil je weten of we gegevens van jou hebben, of wil je iets laten aanpassen of verwijderen? Mail ons dan via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de Autoriteit Persoonsgegevens.</p>
      <p className="form-note">Laatst bijgewerkt: {SITE.bijgewerkt}</p>
    </div>
  );
}
