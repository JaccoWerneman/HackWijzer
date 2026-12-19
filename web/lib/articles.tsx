import Link from 'next/link';
import type { ReactNode } from 'react';

export type Article = {
  slug: string;
  titel: string;
  kort: string;
  omschrijving: string;
  bijgewerkt: string;
  /** Datum laatste inhoudelijke wijziging, JJJJ-MM-DD (voor dateModified en sitemap). */
  iso: string;
  /** Optionele kortere titel voor Google (max 50 tekens; " | Hackwijzer" komt erachter). Anders wordt titel gebruikt. */
  seotitel?: string;
  inhoud: () => ReactNode;
};

const Scan = () => <Link href="/">gratis scan</Link>;

export const ARTICLES: Article[] = [
  {
    slug: 'website-gehackt-controleren',
    titel: 'Is mijn website gehackt? Zo controleer je het',
    kort: 'Is mijn website gehackt?',
    omschrijving: 'Herken de signalen van een gehackte website en lees stap voor stap wat je moet doen. In gewoon Nederlands, zonder vakjargon.',
    bijgewerkt: '19 december 2026',
    iso: '2026-12-19',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> een gehackte website herken je meestal aan vreemde doorverwijzingen, een waarschuwing van Google of je browser, onbekende pagina&apos;s of gebruikers, of mail van je hostingpartij. Zie je één van die signalen, handel dan dezelfde dag: wachtwoorden wijzigen, je webbouwer of host inschakelen en een schone back-up terugzetten.</p>

        <h2>De 7 meest voorkomende signalen</h2>
        <p>Hackers willen meestal niet dat je iets merkt. Ze gebruiken je site liever stilletjes om spam te versturen, bezoekers door te sturen of zoekmachines te misleiden. Let daarom op deze signalen:</p>
        <ol>
          <li><strong>Je site stuurt door naar een vreemde site.</strong> Vaak alleen voor bezoekers die via Google komen of via hun telefoon, zodat jij het zelf niet ziet. Test het daarom ook eens via een zoekresultaat en op je mobiel.</li>
          <li><strong>Google of je browser waarschuwt.</strong> Een rood scherm met &quot;Misleidende website&quot; of de melding &quot;Deze site is mogelijk gehackt&quot; in de zoekresultaten.</li>
          <li><strong>Vreemde zoekresultaten.</strong> Zoek op <code>site:jouwdomein.nl</code> in Google. Zie je pagina&apos;s over medicijnen, casino&apos;s of nepmerken die jij niet hebt gemaakt? Dan is het mis.</li>
          <li><strong>Onbekende gebruikers of beheerders.</strong> Kijk in je CMS (bijvoorbeeld WordPress) of er beheerders zijn die je niet kent.</li>
          <li><strong>Mail van je hostingpartij.</strong> Bijvoorbeeld dat je site spam verstuurt, of dat er een verdacht bestand is gevonden.</li>
          <li><strong>Je site is ineens traag of valt steeds uit.</strong> Dat kan ook andere oorzaken hebben, maar verborgen software van een hacker kost veel rekenkracht.</li>
          <li><strong>Klanten krijgen vreemde mail uit jouw naam.</strong> Dat hoeft niet via je website te gaan, maar is wel een reden om alles na te lopen.</li>
        </ol>

        <h2>Wat je zelf in 10 minuten kunt controleren</h2>
        <ul>
          <li>Doe een <Scan /> op Hackwijzer. Die laat zien of het slotje in orde is, of je site verouderde software gebruikt en hoe de beveiligingsinstellingen staan.</li>
          <li>Zoek op <code>site:jouwdomein.nl</code> in Google en scroll door de resultaten.</li>
          <li>Controleer je site bij Google Safe Browsing: <a href="https://transparencyreport.google.com/safe-browsing/search" rel="noopener">transparencyreport.google.com/safe-browsing</a>.</li>
          <li>Log in op je CMS en bekijk de lijst met gebruikers en de lijst met plugins.</li>
          <li>Heb je Google Search Console? Kijk onder &quot;Beveiliging en handmatige acties&quot;.</li>
        </ul>
        <div className="notice"><p><strong>Goed om te weten:</strong> een gratis buitenscan zoals die van Hackwijzer kijkt naar wat iedere bezoeker kan zien. Verborgen code diep in je site vind je daarmee niet altijd. Twijfel je, laat dan je hostingpartij of webbouwer meekijken.</p></div>

        <h2>Wat moet ik doen als mijn website gehackt is?</h2>
        <ol>
          <li><strong>Raak niet in paniek, maar wacht ook niet.</strong> Hoe langer een hack duurt, hoe groter de schade voor je naam en je plek in Google.</li>
          <li><strong>Wijzig alle wachtwoorden.</strong> Van je CMS, je hostingaccount, FTP, de database en je mail. Doe dit vanaf een computer waarvan je zeker weet dat hij schoon is.</li>
          <li><strong>Schakel hulp in.</strong> Bel je hostingpartij of webbouwer. Veel hostingpartijen hebben back-ups en weten wat ze moeten doen.</li>
          <li><strong>Zet een schone back-up terug.</strong> Kies een back-up van vóór de hack. Werk daarna meteen alle software bij, anders komt de hacker via hetzelfde gat terug.</li>
          <li><strong>Laat Google opnieuw kijken.</strong> Heb je een waarschuwing gekregen, vraag dan in Search Console om een nieuwe controle.</li>
          <li><strong>Denk aan je bezoekers.</strong> Zijn er mogelijk persoonsgegevens buitgemaakt, zoals klantgegevens uit een webshop? Dan moet je dat binnen 72 uur melden bij de <a href="https://autoriteitpersoonsgegevens.nl/themas/beveiliging/datalekken" rel="noopener">Autoriteit Persoonsgegevens</a>.</li>
        </ol>

        <h2>Hoe voorkom je het?</h2>
        <p>De meeste websites worden niet gehackt door een slimme hacker die het op jou gemunt heeft, maar door automatische programma&apos;s die het hele internet afzoeken naar bekende zwakke plekken. De belangrijkste bescherming is daarom saai maar effectief:</p>
        <ul>
          <li>Houd je CMS, plugins en thema&apos;s up-to-date, liefst met automatische updates.</li>
          <li>Verwijder plugins en thema&apos;s die je niet gebruikt.</li>
          <li>Gebruik sterke, unieke wachtwoorden en zet tweestapsverificatie aan.</li>
          <li>Zorg voor automatische back-ups die niet op dezelfde server staan.</li>
          <li>Controleer je site regelmatig, bijvoorbeeld elke maand met een <Scan />.</li>
        </ul>
        <p>Meer weten over de zwakke plekken die het vaakst misgaan? Lees <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken in websites</Link>.</p>
      </>
    ),
  },
  {
    slug: 'ssl-certificaat-en-https-uitleg',
    titel: 'SSL, HTTPS en het slotje in gewone taal',
    kort: 'SSL, HTTPS en het slotje',
    omschrijving: 'Wat is een SSL-certificaat, waarom staat er "Niet veilig" bij je website en hoe los je het op? Uitleg in gewone taal.',
    bijgewerkt: '19 december 2026',
    iso: '2026-12-19',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> HTTPS zorgt dat alles tussen je bezoeker en je website versleuteld wordt verstuurd. Daarvoor heb je een SSL-certificaat nodig (tegenwoordig heet dat officieel TLS). Zonder certificaat, of met een verlopen certificaat, zet de browser &quot;Niet veilig&quot; bij je site. Een goed certificaat is bij de meeste hostingpartijen gratis.</p>

        <h2>Wat is het verschil tussen http en https?</h2>
        <p>Bij <strong>http</strong> gaat alles wat een bezoeker invult als leesbare tekst over het internet. Iedereen die tussen de bezoeker en jouw server zit, bijvoorbeeld op een openbaar wifinetwerk, kan meelezen. Bij <strong>https</strong> wordt dat versleuteld: een meelezer ziet alleen onleesbare tekens.</p>
        <p>Voor je bedrijf betekent dat:</p>
        <ul>
          <li>Contactformulieren, inloggegevens en bestellingen zijn beschermd.</li>
          <li>Bezoekers zien geen waarschuwing, en vertrouwen je site meer.</li>
          <li>Google geeft de voorkeur aan sites met https.</li>
          <li>Veel moderne browserfuncties werken alleen nog via https.</li>
        </ul>

        <h2>Waarom staat er &quot;Niet veilig&quot; bij mijn website?</h2>
        <p>Dat heeft bijna altijd één van deze oorzaken:</p>
        <table>
          <thead><tr><th>Oorzaak</th><th>Wat je kunt doen</th></tr></thead>
          <tbody>
            <tr><td>Er is helemaal geen certificaat</td><td>Zet in je hostingpaneel een gratis Let&apos;s Encrypt-certificaat aan.</td></tr>
            <tr><td>Het certificaat is verlopen</td><td>Laat het vernieuwen en zet automatisch verlengen aan.</td></tr>
            <tr><td>Het certificaat hoort bij een ander adres (bijvoorbeeld alleen zonder www)</td><td>Vraag een certificaat aan dat beide adressen dekt.</td></tr>
            <tr><td>De pagina laadt nog plaatjes of scripts via http://</td><td>Vervang die adressen door https://. Dit heet &quot;gemengde inhoud&quot;.</td></tr>
            <tr><td>Bezoekers komen binnen via http:// en worden niet doorgestuurd</td><td>Zet &quot;HTTPS forceren&quot; aan in je hostingpaneel of CMS.</td></tr>
          </tbody>
        </table>
        <p>Met de <Scan /> van Hackwijzer zie je in één keer welke van deze punten bij jouw site spelen.</p>

        <h2>Is een gratis SSL-certificaat veilig genoeg?</h2>
        <p>Ja. Een gratis certificaat van Let&apos;s Encrypt versleutelt precies even sterk als een betaald certificaat. Betaalde certificaten geven soms extra controle op de identiteit van je bedrijf of een verzekering, maar browsers tonen dat verschil al jaren niet meer. Voor bijna elke kleine ondernemer of particulier is gratis prima. Let wel op één ding: gratis certificaten zijn 90 dagen geldig of korter. Automatisch verlengen moet dus aanstaan.</p>

        <h2>Wat is HSTS en moet ik het instellen?</h2>
        <p>HSTS is een instructie die je website aan de browser geeft: &quot;kom hier voortaan alleen nog via https binnen&quot;. De browser onthoudt dat, en weigert daarna een onbeveiligde verbinding. Dat beschermt bezoekers tegen een aanvaller die probeert ze naar de onbeveiligde versie te lokken.</p>
        <p>Het is één regel die je webbouwer of hostingpartij toevoegt: <code>Strict-Transport-Security: max-age=31536000</code>. Zet het pas aan als je hele site goed via https werkt, want de browser onthoudt het een jaar.</p>

        <h2>Verlopen SSL-certificaat oplossen in 3 stappen</h2>
        <ol>
          <li>Log in bij je hostingpartij en zoek naar &quot;SSL&quot;, &quot;certificaat&quot; of &quot;Let&apos;s Encrypt&quot;.</li>
          <li>Vernieuw het certificaat of zet het opnieuw aan. Bij de meeste partijen duurt dat een paar minuten.</li>
          <li>Zet automatisch verlengen aan, en controleer met een <Scan /> of alles weer in orde is.</li>
        </ol>
        <p>Lukt het niet? Vraag je hostingpartij om hulp. Dit is een van de meest gestelde vragen bij hun helpdesk, dus ze weten precies wat ze moeten doen.</p>
      </>
    ),
  },
  {
    slug: 'meest-voorkomende-website-lekken',
    titel: 'De 5 meest voorkomende zwakke plekken in websites',
    kort: 'De 5 meest voorkomende zwakke plekken',
    omschrijving: 'Verouderde plugins, ontbrekende beveiligingsinstellingen en meer: de vijf zwakke plekken die het vaakst misgaan, in gewone taal uitgelegd.',
    bijgewerkt: '19 december 2026',
    iso: '2026-12-19',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> de meeste websites worden niet gehackt door slimme trucs, maar door vijf bekende zwakke plekken: verouderde software, zwakke wachtwoorden, een slotje dat niet goed staat, ontbrekende beveiligingsinstellingen en software die te veel over zichzelf vertelt. Bijna allemaal zijn ze snel op te lossen.</p>

        <h2>1. Verouderde software en plugins</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Elke keer dat er een lek in WordPress, een plugin of PHP wordt gevonden, komt er een update. Tegelijk wordt het lek openbaar. Hackers laten daarna programma&apos;s het hele internet afzoeken naar sites die die update nog niet hebben. Jij hoeft dus geen doelwit te zijn: je bent gewoon één van de vele sites die toevallig nog openstaat.</p>
        <p><strong>Wat kun je nu doen?</strong> Zet automatische updates aan voor je CMS en plugins. Verwijder plugins die je niet gebruikt. Vraag je hostingpartij welke PHP-versie je site draait: PHP 8.1 en ouder krijgen geen beveiligingsupdates meer.</p>

        <h2>2. Zwakke of hergebruikte wachtwoorden</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Wachtwoorden van datalekken bij andere sites worden massaal uitgeprobeerd op inlogpagina&apos;s. Gebruik je hetzelfde wachtwoord voor je webshop als voor een oude forumaccount, dan is dat een open deur.</p>
        <p><strong>Wat kun je nu doen?</strong> Gebruik een wachtwoordmanager, een uniek wachtwoord per account en zet tweestapsverificatie aan voor je CMS en je hostingaccount. Op <a href="https://haveibeenpwned.com/" rel="noopener">haveibeenpwned.com</a> kun je controleren of je mailadres in een bekend datalek zit.</p>

        <h2>3. Het slotje staat niet goed</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Zonder goed certificaat kan wat bezoekers invullen worden meegelezen, en zet de browser &quot;Niet veilig&quot; bij je site. Ook een site die nog oude versleuteling (TLS 1.0 of 1.1) toestaat, laat een achterdeur open.</p>
        <p><strong>Wat kun je nu doen?</strong> Zorg voor een geldig certificaat met automatisch verlengen, stuur alle bezoekers door naar https en zet oude versleuteling uit. Lees meer in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje in gewone taal</Link>.</p>

        <h2>4. Ontbrekende beveiligingsinstellingen (security headers)</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Security headers zijn korte instructies die je server bij elke pagina meestuurt naar de browser. Ze zeggen bijvoorbeeld: &quot;laat deze site niet verstopt in een andere site laden&quot; of &quot;voer alleen scripts uit van deze plekken&quot;. Ze kosten niets en houden veel aanvallen tegen, maar staan op de meeste kleine sites niet aan.</p>
        <table>
          <thead><tr><th>Instelling</th><th>Wat het doet, in gewone taal</th></tr></thead>
          <tbody>
            <tr><td>Strict-Transport-Security</td><td>De browser komt alleen nog beveiligd binnen.</td></tr>
            <tr><td>Content-Security-Policy</td><td>Een lijst van plekken waar je site scripts en plaatjes vandaan mag halen. Kwaadaardige code van elders wordt geblokkeerd.</td></tr>
            <tr><td>X-Frame-Options</td><td>Je site kan niet onzichtbaar in een andere site worden geladen.</td></tr>
            <tr><td>X-Content-Type-Options</td><td>De browser gaat niet raden wat voor bestand iets is.</td></tr>
            <tr><td>Referrer-Policy</td><td>Er lekt geen volledig adres mee als een bezoeker doorklikt naar een andere site.</td></tr>
          </tbody>
        </table>
        <p><strong>Wat kun je nu doen?</strong> Doe een <Scan /> en stuur het rapport naar je webbouwer. Voor de meeste headers is het één regel in de serverinstellingen.</p>

        <h2>5. Software die te veel over zichzelf vertelt</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Veel servers sturen standaard mee welke software en welke versie ze gebruiken, bijvoorbeeld <code>Apache/2.4.41</code> of <code>PHP/7.4</code>. Daarmee kan iedereen, ook een hacker, zien welke van je software verouderd is. Zo laten hackers zien welke software je site gebruikt: ze hoeven het alleen maar te lezen.</p>
        <p><strong>Wat kun je nu doen?</strong> Laat je hostingpartij of webbouwer de versienummers verbergen. Belangrijker nog: zorg dat de software up-to-date is, dan maakt het minder uit wat er zichtbaar is.</p>

        <h2>Website beveiligen zonder technische kennis</h2>
        <p>Je hoeft dit niet allemaal zelf te kunnen. Wel helpt het als je weet wat je moet vragen. Daarvoor is Hackwijzer gemaakt: je doet een <Scan />, krijgt een cijfer van A tot F met uitleg per punt, en stuurt de link naar je webbouwer of hostingpartij. Die weet dan precies wat er moet gebeuren.</p>
      </>
    ),
  },
  {
    slug: 'kosten-website-beveiligen-mkb',
    titel: 'Wat kost het om je website te laten beveiligen? Zelf checken, laten monitoren of een ethische hacker',
    seotitel: 'Kosten website beveiligen voor het mkb',
    kort: 'Wat kost website-beveiliging?',
    omschrijving: 'Van gratis zelf checken tot een pentest door een ethische hacker: wat kost website-beveiliging voor kleine ondernemers, en wat heb je echt nodig?',
    bijgewerkt: '19 december 2026',
    iso: '2026-12-19',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> voor de meeste kleine ondernemers is een goede basis gratis of goedkoop: een gratis scan, automatische updates en een goed wachtwoordbeleid. Een pentest door een ethische hacker kost al snel honderden tot duizenden euro&apos;s en is vooral zinvol als je veel klantgegevens of betalingen verwerkt.</p>

        <h2>Drie niveaus, van gratis tot maatwerk</h2>
        <table>
          <thead><tr><th>Niveau</th><th>Wat het is</th><th>Wat het ongeveer kost</th></tr></thead>
          <tbody>
            <tr><td><strong>Zelf checken</strong></td><td>Een scan van buitenaf die laat zien wat iedere bezoeker en iedere hacker ook ziet: het slotje, serverinstellingen en verouderde software.</td><td>Gratis, bijvoorbeeld met de <Scan /> van Hackwijzer</td></tr>
            <tr><td><strong>Laten monitoren</strong></td><td>Je site wordt automatisch en regelmatig gecontroleerd. Je krijgt een seintje als je certificaat bijna verloopt of er een nieuw lek is.</td><td>Meestal enkele tientjes per maand of minder</td></tr>
            <tr><td><strong>Pentest door een ethische hacker</strong></td><td>Een specialist probeert met toestemming echt in te breken, ook achter de inlogpagina en in de code.</td><td>Vaak € 100 tot € 175 per uur; een kleine test is al snel 1 tot 3 dagen werk</td></tr>
          </tbody>
        </table>
        <p>De bedragen zijn een indicatie. Prijzen verschillen sterk per aanbieder en per site.</p>

        <h2>Wat heb jij nodig?</h2>
        <ul>
          <li><strong>Een informatieve site zonder inlog of betalingen</strong> (zzp&apos;er, vereniging, hobby): de gratis scan plus automatische updates is meestal genoeg. Controleer elke maand even.</li>
          <li><strong>Een webshop of site met klantaccounts:</strong> laat regelmatig monitoren, en zorg dat iemand (je webbouwer of host) verantwoordelijk is voor updates. Je verwerkt persoonsgegevens, dus de AVG vraagt om &quot;passende beveiliging&quot;.</li>
          <li><strong>Veel gevoelige gegevens, zoals medische of financiële informatie:</strong> overweeg één keer per jaar een pentest door een specialist.</li>
        </ul>

        <h2>Ben ik aansprakelijk als mijn website gehackt wordt?</h2>
        <p>Verwerk je persoonsgegevens, zoals namen en mailadressen uit een contactformulier of klantgegevens in een webshop? Dan moet je volgens de AVG &quot;passende technische en organisatorische maatregelen&quot; nemen. Wordt je site gehackt en lekken er gegevens, dan moet je dat binnen 72 uur melden bij de <a href="https://autoriteitpersoonsgegevens.nl/themas/beveiliging/datalekken" rel="noopener">Autoriteit Persoonsgegevens</a>, en soms ook aan de mensen om wie het gaat. Kun je laten zien dat je de basis op orde had, dan sta je sterker. Dit is geen juridisch advies: twijfel je, vraag het dan na bij een jurist.</p>

        <h2>Checklist website-beveiliging voor het mkb</h2>
        <ul>
          <li>Geldig certificaat met automatisch verlengen</li>
          <li>Alle bezoekers automatisch naar https</li>
          <li>CMS, plugins en thema&apos;s automatisch bijgewerkt</li>
          <li>Ongebruikte plugins en oude beheerders verwijderd</li>
          <li>Unieke wachtwoorden en tweestapsverificatie</li>
          <li>Automatische back-ups op een andere plek dan je website</li>
          <li>Beveiligingsinstellingen (security headers) aan</li>
          <li>SPF en DMARC voor je maildomein, tegen nepmail uit jouw naam</li>
          <li>Elke maand een controle, bijvoorbeeld met de <Scan /></li>
        </ul>

        <h2>Wie kan mijn website veilig maken?</h2>
        <p>Begin bij je eigen webbouwer of hostingpartij: zij hebben toegang en kennen je site. Stuur ze het Hackwijzer-rapport, dan weten ze precies welke punten aandacht nodig hebben. Heb je geen vaste webbouwer meer, of wil je een grondige test? Zoek dan een specialist die met een duidelijke offerte en schriftelijke toestemming werkt, en vraag naar ervaring met sites zoals de jouwe.</p>
        <p>Hackwijzer werkt aan een betaalde, diepere check en maandelijkse controle voor ondernemers en webbouwers. Wil je op de hoogte blijven? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
