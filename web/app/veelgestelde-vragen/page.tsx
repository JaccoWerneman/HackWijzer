import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ScanForm } from '@/components/ScanForm';
import { AANBOD, euro, HERCONTROLE_DAGEN, verkoopAan } from '@/lib/aanbod';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Veelgestelde vragen',
  description: 'Antwoord op vragen over de gratis scan, de volledige check, bewaking en je privacy. Wat betekent je cijfer, wat kost het en wat bewaren we?',
  alternates: { canonical: '/veelgestelde-vragen' },
};

type Vraag = [vraag: string, antwoord: ReactNode];
type Groep = { id: string; titel: string; vragen: Vraag[] };

// Houd de antwoorden gelijk met /scanner, /privacy, /voorwaarden en met wat de scanner echt doet (worker/src).
function groepen(verkoop: boolean): Groep[] {
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;
  return [
    { id: 'gratis-scan', titel: 'Gratis scan', vragen: [
      ['Is de scan echt gratis?', <p key="a">Ja. Je hebt geen account nodig en we vragen geen betaalgegevens.</p>],
      ['Wat betekent mijn cijfer?', <>
        <p>Je begint met 100 punten en elk probleem kost punten. Vanaf 90 punten krijg je een A, vanaf 80 een B, vanaf 70 een C, vanaf 60 een D en vanaf 50 een E. Daaronder is het een F.</p>
        <p>Een groot probleem zet een grens aan je cijfer. Zonder werkend slotje krijg je altijd een F, en met zichtbaar verouderde software hooguit een D. <Link href="/scanner#cijfer">Zo tellen we de punten</Link>.</p>
      </>],
      ['Kan mijn site met een A nog gehackt worden?', <p key="a">Ja, dat kan. Een A betekent dat de buitenkant goed op orde is. Zwakke wachtwoorden, fouten in de code en problemen achter een inlogpagina kan de gratis scan niet zien.</p>],
      ['Kan de scan iets stukmaken op mijn site?', <p key="a">Nee. De scan opent je homepage zoals een gewone bezoeker, leest wat je server meestuurt en test welke versleuteling hij aankan. We loggen niet in, vullen geen formulieren in en veranderen niets. <Link href="/scanner">Lees hoe we scannen</Link>.</p>],
      ['Hoe los ik de problemen op?', <p key="a">Bij elk punt in je rapport staat wat het is en wat je eraan kunt doen. Doet iemand anders je website? Kopieer dan met één klik een bericht voor je webbouwer, of bewaar het rapport als pdf.</p>],
      ['Ik heb iets opgelost, maar mijn cijfer is hetzelfde. Hoe kan dat?', <p key="a">We doen hooguit één nieuwe scan per uur voor dezelfde website. Scan je eerder opnieuw, dan zie je de vorige uitslag nog. Wacht een uur en probeer het dan weer.</p>],
      ['Mag ik de website van iemand anders scannen?', <p key="a">Ja, als je dat met een eerlijk doel doet, bijvoorbeeld voor een klant. De gratis scan bekijkt alleen openbare informatie. Je mag de uitkomst niet gebruiken om iemand aan te vallen, te chanteren of zwart te maken.</p>],
      ['Hoe zorg ik dat jullie mijn website niet scannen?', <p key="a">Mail ons via {mail}, het liefst vanaf een adres op dat domein. We zetten je domein dan op een lijst die we nooit meer scannen. Dat geldt ook voor alle subdomeinen, zoals shop.jouwbedrijf.nl.</p>],
      ['Kan ik mijn site vaker laten scannen?', <p key="a">Ja, gratis. Vul onder je rapport je e-mailadres in, dan scannen we je site elke maand opnieuw. Je krijgt alleen een mail als je cijfer verandert, en in elke mail staat een link om je af te melden. Dit is de gewone gratis scan. Betaalde bewaking kijkt ook naar lekken in je plugins en waarschuwt je tussendoor.</p>],
    ] },
    { id: 'volledige-check', titel: 'Volledige check', vragen: [
      ['Wat is het verschil met de gratis scan?', <>
        <p>De gratis scan bekijkt de buitenkant van je site. De volledige check zoekt ook naar bekende lekken in je plugins, bestanden die per ongeluk openstaan, vergeten testsites en domeinnamen die op de jouwe lijken.</p>
        <p>Per probleem krijg je een stappenplan voor jouw systeem, zoals WordPress of Shopify.</p>
      </>],
      ['Wanneer krijg ik een account?', <p key="a">Als je de volledige check of bewaking bestelt. In je account staan je websites en rapporten bij elkaar. Inloggen gaat met een link in je mail, dus je hoeft geen wachtwoord te onthouden. Voor de gratis scan heb je geen account nodig.</p>],
      ['Hoe bewijs ik dat de website van mij is?', <>
        <p>Je krijgt een code in je account. Die zet je op één van deze drie plekken:</p>
        <ul>
          <li><strong>In je website,</strong> als regel in de head. Dat is handig bij WordPress, Shopify, Wix en Squarespace.</li>
          <li><strong>Op je server,</strong> als klein tekstbestand.</li>
          <li><strong>Bij je domeinnaam,</strong> als DNS-record. Het kan een paar uur duren voordat we dat zien.</li>
        </ul>
        <p>Laat de code daarna staan, want we kijken er voor elke check opnieuw naar. Is hij weg, dan krijg je een mail en heb je een week om hem terug te zetten. Daarna stoppen we met controleren tot de code er weer staat.</p>
      </>],
      ['Waarom moet ik dat bewijzen?', <p key="a">De volledige check kijkt dieper dan een gewone bezoeker. Met het bewijs voorkomen we dat iemand anders jouw website laat onderzoeken.</p>],
      ['Wat kost de volledige check?', <p key="a">{euro(AANBOD.eenmalig.cent)}, eenmalig en inclusief btw. Je kunt daarna {HERCONTROLE_DAGEN} dagen lang opnieuw controleren of alles is opgelost, en je krijgt de eerste maand bewaking gratis. {!verkoop && <>De volledige check is nog niet te koop. Doe een <Link href="/#scan">gratis scan</Link> en meld je onder je rapport aan, dan mailen we je zodra het kan.</>}</p>],
      ['Kan de volledige check iets stukmaken?', <p key="a">We lezen alleen. We loggen niet in, raden geen wachtwoorden, versturen geen formulieren en veranderen niets. Een kleine server kan wel even merken dat er extra bezoek is.</p>],
      ['Hoelang duurt de volledige check?', <p key="a">Een paar minuten. Als hij klaar is, krijg je een mail en staat het rapport in je account.</p>],
      ['Kan ik mijn aankoop ongedaan maken?', <p key="a">Ja, binnen 14 dagen en zonder reden. Je krijgt dan het hele bedrag terug, en je toegang tot nieuwe checks stopt meteen.{verkoop && <> Dat regel je op de pagina <Link href="/herroepen">Aankoop ongedaan maken</Link>.</>}</p>],
    ] },
    { id: 'bewaking', titel: 'Bewaking', vragen: [
      ['Wat doen jullie bij bewaking?', <p key="a">We doen steeds opnieuw de volledige check en mailen je wat er is veranderd. Bij een jaarabonnement is dat elke twee weken, en als je per maand betaalt elke maand. Tussendoor krijg je een waarschuwing als er iets misgaat.</p>],
      ['Welke waarschuwingen krijg ik?', <>
        <p>We mailen je als we zien dat:</p>
        <ul>
          <li>er een nieuw lek bekend is in software op je site</li>
          <li>je site offline is, en als hij weer terug is</li>
          <li>er iets vreemds op je voorpagina staat, zoals een onbekend script, reclame voor gokken of een doorverwijzing naar een andere site</li>
          <li>Google je site als gevaarlijk aanmerkt</li>
          <li>er een nieuwe domeinnaam is die op de jouwe lijkt</li>
          <li>je certificaat of domeinnaam bijna verloopt</li>
        </ul>
        <p>Bij een .nl-domeinnaam is de einddatum niet openbaar. Daar zien we alleen of hij is opgezegd.</p>
        <p>We kunnen iets missen of te laat zien. Je blijft dus zelf verantwoordelijk voor updates en verlenging.</p>
      </>],
      ['Hoe snel weet ik dat mijn site offline is?', <p key="a">We kijken elke tien minuten. Reageert je site niet, dan proberen we het nog twee keer, zodat je geen mail krijgt van een korte hapering. Meestal hoor je het binnen ongeveer een kwartier.</p>],
      ['Wat kost bewaking?', <p key="a">{euro(AANBOD.jaar.cent)} per jaar, en daar zit de volledige check bij. Per maand kan ook, voor {euro(AANBOD.maand.cent)}, na een volledige check. De prijzen zijn inclusief btw.{!verkoop && ' Bewaking is nog niet te koop. Op de voorpagina kun je je aanmelden, dan mailen we je zodra het kan.'}</p>],
      ['Hoe betaal ik voor bewaking?', <p key="a">Online, via Mollie. Een jaar betaal je in één keer. Betaal je per maand, dan schrijven we het bedrag na de eerste betaling elke maand automatisch af, tot je opzegt.</p>],
      ['Hoe zeg ik op?', <p key="a">Betaal je per maand, dan zeg je op in je account wanneer je wilt. De bewaking loopt door tot het einde van de maand die je hebt betaald. Betaal je per jaar, dan stopt het na dat jaar vanzelf. Je krijgt vooraf een mail, en in de laatste 30 dagen kun je een nieuw jaar bestellen zonder dagen kwijt te raken. Ook de gratis eerste maand stopt vanzelf.</p>],
      ['Kan ik de mails uitzetten?', <p key="a">Ja, in je account. De waarschuwingen en de mail na elke automatische controle zet je los van elkaar aan of uit.</p>],
    ] },
    { id: 'privacy', titel: 'Privacy', vragen: [
      ['Wat bewaren jullie, en hoelang?', <>
        <ul>
          <li><strong>Gratis rapporten:</strong> 90 dagen.</li>
          <li><strong>Rapporten van een volledige check:</strong> hooguit 2 jaar.</li>
          <li><strong>Je aanmelding voor een dienst:</strong> tot je je afmeldt, en hooguit 12 maanden.</li>
          <li><strong>Je aanmelding voor de gratis maandelijkse scan:</strong> tot je je afmeldt.</li>
          <li><strong>Je bestellingen:</strong> 7 jaar, want dat moet van de Belastingdienst.</li>
        </ul>
        <p>De hele lijst staat in onze <Link href="/privacy">privacyverklaring</Link>.</p>
      </>],
      ['Wie kan mijn rapport zien?', <>
        <p>Een gratis rapport zie je alleen met de persoonlijke link. Het staat niet in zoekmachines. Stuur je de link door, dan kan die ander het rapport ook bekijken. Het rapport van een volledige check staat alleen in je eigen account.</p>
        <p>Heeft je site een A of B, dan zijn je webadres, het cijfer en de scandatum wel op te vragen via onze <Link href="/badge">badge</Link>. Wil je dat niet, mail ons dan.</p>
      </>],
      ['Gebruiken jullie cookies?', <p key="a">Geen cookies om je te volgen en geen advertentiecookies. Alleen als je inlogt, zetten we twee cookies die nodig zijn om je ingelogd te houden. Die verlopen na 30 dagen.</p>],
      ['Verkopen jullie mijn gegevens?', <p key="a">Nee, nooit. We werken wel met bedrijven die de website, de scanner, de mail en de database voor ons draaien. Welke dat zijn, staat in de <Link href="/privacy">privacyverklaring</Link>.</p>],
      ['Hoe laat ik mijn gegevens verwijderen?', <p key="a">Heb je een account, dan verwijder je dat zelf bij je instellingen, met al je rapporten. Voor al het andere mail je {mail}. Bestelgegevens moeten we 7 jaar bewaren, maar we halen je e-mailadres er dan af.</p>],
    ] },
  ];
}

export default function Page() {
  const lijst = groepen(verkoopAan());
  return (
    <div className="wrap narrow page">
      <h1>Veelgestelde vragen</h1>
      <p className="lead">Klik op een vraag om het antwoord te lezen.</p>
      <nav className="vv-nav" aria-label="Onderwerpen">
        {lijst.map((g) => <a key={g.id} href={`#${g.id}`}>{g.titel}</a>)}
      </nav>
      {lijst.map((g) => (
        <section key={g.id} id={g.id} className="vv-groep">
          <h2>{g.titel}</h2>
          {g.vragen.map(([v, a]) => <details key={v}><summary>{v}</summary><div className="vv-antwoord">{a}</div></details>)}
        </section>
      ))}
      <h2>Staat je vraag er niet bij?</h2>
      <p>Stuur ons een bericht via de <Link href="/contact">contactpagina</Link>. We lezen alles zelf en reageren meestal binnen 2 werkdagen.</p>
      <div className="scan-box"><h2>Benieuwd naar je eigen site?</h2><ScanForm /></div>
    </div>
  );
}
