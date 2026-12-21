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
  /** Datum eerste publicatie, JJJJ-MM-DD (standaard 2026-12-19, de lancering). */
  gepubliceerd?: string;
  /** Optionele kortere titel voor Google (max 50 tekens; " | Hackwijzer" komt erachter). Anders wordt titel gebruikt. */
  seotitel?: string;
  inhoud: () => ReactNode;
};

const Scan = () => <Link href="/">gratis scan</Link>;

export const ARTICLES: Article[] = [
  {
    slug: 'website-gehackt-controleren',
    titel: 'Website gehackt? Zo controleer je het en dit doe je meteen',
    seotitel: 'Website gehackt? Check het zelf en dit doe je nu',
    kort: 'Is mijn website gehackt?',
    omschrijving: 'Website gehackt of twijfel je? Herken de signalen, controleer het zelf in 10 minuten en lees wat je meteen doet. In gewoon Nederlands, zonder vakjargon.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> een gehackte website herken je meestal aan vreemde doorverwijzingen, een waarschuwing van Google of je browser, pagina&apos;s of gebruikers die je niet kent, of een mail van je hostingpartij. Zie je zo&apos;n signaal? Noteer dan dezelfde dag wat je ziet, wijzig je wachtwoorden en schakel je webbouwer of hostingpartij in. Vraag Google pas om een nieuwe controle als de site is opgeschoond.</p>

        <p>Een gehackte website is vervelend, maar je bent er niet de enige mee en het is bijna altijd op te lossen. In dit artikel lees je hoe je herkent of je website gehackt is, wat je zelf kunt controleren, wat je meteen doet en hoe je voorkomt dat het opnieuw gebeurt. Bij elke stap staat waarom die belangrijk is, en waar het kan een zin die je zo naar je webbouwer kunt sturen.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#herkennen">Hoe herken je een gehackte website?</a></li>
            <li><a href="#doorsturen">Waarom stuurt mijn website door naar een vreemde site, terwijl ik niets zie?</a></li>
            <li><a href="#google-waarschuwing">Google waarschuwt voor malware of een gevaarlijke website: wat betekent dat?</a></li>
            <li><a href="#zelf-controleren">Website gehackt check: wat kun je zelf in 10 minuten controleren?</a></li>
            <li><a href="#wat-nu">Website gehackt, en nu? Dit doe je meteen</a></li>
            <li><a href="#melden">Moet ik een gehackte website melden?</a></li>
            <li><a href="#voorkomen">Hoe voorkom je dat je website opnieuw gehackt wordt?</a></li>
            <li><a href="#hulp">Wanneer heb je professionele hulp nodig?</a></li>
          </ol>
        </nav>

        <h2 id="herkennen">Hoe herken je een gehackte website?</h2>
        <p>Hackers willen meestal niet dat je iets merkt. Ze gebruiken je site liever stilletjes, bijvoorbeeld om spam te versturen, bezoekers naar een andere site te sturen of zoekmachines te misleiden. Daarom zie je een hack zelden aan een grote melding op je voorpagina. Let op deze signalen:</p>
        <ol>
          <li><strong>Je site stuurt door naar een vreemde site.</strong> Bezoekers komen ineens uit op een site met loterijen, pillen of nepwinkels. Vaak gebeurt dat alleen bij bezoekers die via Google komen, waardoor jij het zelf niet ziet. Verderop lees je hoe dat kan.</li>
          <li><strong>Google of je browser waarschuwt.</strong> Bijvoorbeeld een rood scherm met &quot;Misleidende website&quot; of &quot;Gevaarlijke website&quot;, of de tekst &quot;Deze site is mogelijk gehackt&quot; onder je zoekresultaat (de precieze tekst verschilt per browser). Dat kost je direct bezoekers, want de meeste mensen klikken dan weg.</li>
          <li><strong>Vreemde pagina&apos;s in Google.</strong> Typ in Google <code>site:jouwdomein.nl</code> (met je eigen domeinnaam). Je ziet dan welke pagina&apos;s Google van je site kent. Staan er pagina&apos;s over medicijnen, casino&apos;s of merkkleding tussen die jij nooit hebt gemaakt? Dan heeft iemand ze toegevoegd.</li>
          <li><strong>Onbekende gebruikers of beheerders.</strong> In je CMS (het systeem waarmee je je site beheert, zoals WordPress) staat een beheerder die je niet kent. Met zo&apos;n account kan iemand alles op je site veranderen.</li>
          <li><strong>Plugins of bestanden die je niet hebt geïnstalleerd.</strong> Een plugin is een uitbreiding voor je CMS. Een onbekende plugin kan een achterdeur zijn: een verborgen ingang waarmee de hacker later terugkomt.</li>
          <li><strong>Mail van je hostingpartij.</strong> Je hostingpartij (het bedrijf waar je website op een server staat) meldt dat je site spam verstuurt, dat er een verdacht bestand is gevonden of dat je account tijdelijk is geblokkeerd.</li>
          <li><strong>Je site is ineens traag of valt steeds uit.</strong> Dat kan veel oorzaken hebben, maar verborgen software van een hacker kost rekenkracht. Komt het samen met een ander signaal voor, kijk dan goed.</li>
          <li><strong>Klanten krijgen vreemde mail uit jouw naam.</strong> Dat hoeft niet via je website te gaan (je mailbox kan ook gehackt zijn), maar het is wel een reden om alles na te lopen.</li>
        </ol>

        <h2 id="doorsturen">Waarom stuurt mijn website door naar een vreemde site, terwijl ik niets zie?</h2>
        <p>Hackers verstoppen hun werk graag. Google beschrijft dat hackers hun spam soms verbergen met <em>cloaking</em>: een truc waarbij de site iets anders laat zien, afhankelijk van wie er kijkt. Een voorbeeld dat Google noemt: een stukje code dat alleen doorstuurt of extra links toont als de bezoeker via Google binnenkomt (<a href="https://support.google.com/webmasters/answer/9044101?hl=nl" rel="noopener">Google Search Console Help, rapport Beveiligingsproblemen</a>). Typ je zelf je webadres in, dan zie je je gewone site.</p>
        <p><strong>Waarom dat belangrijk is:</strong> je denkt dat er niets aan de hand is, terwijl je bezoekers uit Google weggestuurd worden en Google je site als misleidend kan gaan aanmerken.</p>
        <p><strong>Wat je doet:</strong> zoek je bedrijfsnaam in Google en klik op je eigen zoekresultaat. Doe dat ook op je telefoon via mobiele data (niet via je wifi) en in een privévenster. Kom je dan ergens anders uit, dan is je site vrijwel zeker gehackt.</p>

        <h2 id="google-waarschuwing">Google waarschuwt voor malware of een gevaarlijke website: wat betekent dat?</h2>
        <p>Google houdt een lijst bij van sites met malware (kwaadaardige software) of misleiding. Browsers als Chrome, Firefox en Safari gebruiken die lijst en tonen dan een rood waarschuwingsscherm. Dit is iets anders dan de grijze melding &quot;Niet veilig&quot; in de adresbalk. Die laatste gaat over het slotje (HTTPS) en betekent meestal níet dat je gehackt bent. Het verschil:</p>
        <table>
          <thead>
            <tr><th>Wat je ziet</th><th>Wat het meestal betekent</th><th>Wat je doet</th></tr>
          </thead>
          <tbody>
            <tr><td>&quot;Niet veilig&quot; naast je webadres</td><td>Geen of een verlopen SSL-certificaat (het bestand achter het slotje dat de verbinding versleutelt); je site is waarschijnlijk niet gehackt</td><td>Certificaat laten (her)installeren, zie <Link href="/artikelen/ssl-certificaat-en-https-uitleg">waarom er &quot;niet veilig&quot; bij je website staat</Link></td></tr>
            <tr><td>Rood scherm &quot;Misleidende&quot; of &quot;Gevaarlijke website&quot;</td><td>Google heeft malware of phishing op je site gevonden</td><td>Site laten opschonen en daarna een herbeoordeling aanvragen (zie hieronder)</td></tr>
            <tr><td>&quot;Deze site is mogelijk gehackt&quot; in Google</td><td>Google heeft vreemde inhoud of spam op je site gevonden</td><td>Zelfde aanpak: opschonen, dan herbeoordeling aanvragen</td></tr>
          </tbody>
        </table>
        <p>Wil je weten of Google je site op die lijst heeft? Vul je webadres in bij <a href="https://transparencyreport.google.com/safe-browsing/search" rel="noopener">Google Safe Browsing</a>.</p>

        <h2 id="zelf-controleren">Website gehackt check: wat kun je zelf in 10 minuten controleren?</h2>
        <p>Je hoeft geen IT&apos;er te zijn om een eerste beeld te krijgen. Loop deze lijst langs:</p>
        <ul>
          <li><strong>Doe een <Scan /> op Hackwijzer.</strong> Die laat in gewone taal zien of je slotje in orde is, of je site verouderde software laat zien en hoe de beveiligingsinstellingen staan, met een cijfer van A tot F.</li>
          <li><strong>Zoek op <code>site:jouwdomein.nl</code></strong> in Google en scroll door de resultaten op zoek naar pagina&apos;s die je niet kent.</li>
          <li><strong>Controleer Google Safe Browsing</strong> via de link hierboven.</li>
          <li><strong>Log in op je CMS</strong> en bekijk de lijst met gebruikers (vooral beheerders) en de lijst met plugins. Ken je iets niet, schrijf het op maar verwijder het nog niet.</li>
          <li><strong>Heb je Google Search Console</strong> (een gratis dienst van Google voor website-eigenaren)? Kijk onder &quot;Beveiliging en handmatige acties&quot; en dan &quot;Beveiligingsproblemen&quot;. Daar staat wat Google heeft gevonden en op welke pagina&apos;s.</li>
          <li><strong>Lees je mail</strong> van je hostingpartij terug, ook in je spammap.</li>
        </ul>
        <div className="notice"><p><strong>Goed om te weten:</strong> een gratis buitenscan zoals die van Hackwijzer kijkt naar wat iedere bezoeker kan zien. Daarmee vind je zwakke plekken waar hackers vaak binnenkomen, maar verborgen code diep in je site vind je er niet altijd mee. Vind je niets en twijfel je nog, laat dan je hostingpartij of webbouwer meekijken. Die kan in de bestanden en de database zelf kijken.</p></div>

        <h2 id="wat-nu">Website gehackt, en nu? Dit doe je meteen</h2>
        <p>Weet je het zeker, of is het vermoeden sterk? Volg dan deze stappen, liefst dezelfde dag.</p>
        <ol>
          <li><strong>Blijf rustig en houd een logboek bij.</strong> Schrijf op wat je ziet, wanneer je het zag en wat je doet. Het Nationaal Cyber Security Centrum raadt zo&apos;n logboek aan: het helpt bij het vinden van de oorzaak, bij een aangifte en bij een claim bij je verzekering (<a href="https://www.ncsc.nl/incidenten-en-herstellen/wat-te-doen-bij-een-cyberincident" rel="noopener">NCSC, wat te doen bij een cyberincident</a>). Maak ook schermafbeeldingen.</li>
          <li><strong>Haal zelf nog niets weg.</strong> Het is verleidelijk om vreemde bestanden of gebruikers meteen weg te gooien. Laat dat liever je webbouwer of hostingpartij doen, nadat die ze heeft bekeken. Als je het zelf meteen wist, verdwijnen ook de sporen die laten zien hoe de hacker binnenkwam. Zonder die kennis komt hij vaak via hetzelfde gat terug.</li>
          <li><strong>Wijzig je wachtwoorden en zet tweestapsverificatie aan.</strong> Wijzig de wachtwoorden van je CMS, je hostingaccount, FTP (de manier waarop bestanden naar je server gaan), de database en je mail. Doe dat vanaf een computer waarvan je zeker weet dat hij schoon is. Tweestapsverificatie betekent dat je naast je wachtwoord ook een code op je telefoon nodig hebt; een gestolen wachtwoord alleen is dan niet genoeg.</li>
          <li><strong>Schakel hulp in.</strong> Neem contact op met je webbouwer of hostingpartij. Die hebben vaak back-ups en weten hoe ze een site opschonen. Je kunt dit bericht sturen:
            <div className="notice"><p>&quot;Ik denk dat mijn website [jouwdomein.nl] gehackt is. Ik zie: [wat je ziet, sinds wanneer]. Kun je de site controleren op aangepaste bestanden, onbekende gebruikers en verdachte code, nagaan hoe de hacker binnenkwam, en mij laten weten welke back-ups er zijn van vóór [datum]? Ik heb mijn wachtwoorden al gewijzigd.&quot;</p></div>
          </li>
          <li><strong>Laat de site opschonen en het gat dichten.</strong> Alleen een back-up terugzetten lost het vaak niet op: de back-up bevat ook het oude lek, en soms zat de hacker er al langer in dan je denkt. Laat daarom eerst uitzoeken hoe de hacker binnenkwam, en zet dan een back-up van vóór de hack terug. Werk daarom direct daarna je CMS, plugins en thema&apos;s bij, verwijder wat je niet gebruikt en controleer de gebruikerslijst opnieuw.</li>
          <li><strong>Vraag Google om een nieuwe controle.</strong> Kreeg je een waarschuwing, dan vraag je in Search Console bij &quot;Beveiligingsproblemen&quot; om een herbeoordeling, maar pas als álle problemen op alle pagina&apos;s zijn opgelost. Leg in je aanvraag uit wat het probleem was, wat je hebt gedaan en wat het resultaat is. Volgens Google kan zo&apos;n controle enkele dagen tot enkele weken duren (<a href="https://support.google.com/webmasters/answer/9044101?hl=nl" rel="noopener">Google Search Console Help</a>).</li>
          <li><strong>Denk aan je klanten en bezoekers.</strong> Staan er persoonsgegevens op je site, zoals klantgegevens of formulieren? Lees dan de volgende vraag.</li>
        </ol>

        <h2 id="melden">Moet ik een gehackte website melden?</h2>
        <p>Als er bij de hack mogelijk persoonsgegevens zijn buitgemaakt (namen, adressen, mailadressen, bestellingen), is dat een datalek. De Europese privacytoezichthouders zetten de regels voor kleine bedrijven op een rij (<a href="https://edpb.europa.eu/sme-data-protection-guide/data-breaches_nl" rel="noopener">EDPB, gids voor het mkb over datalekken</a>):</p>
        <ul>
          <li>Je meldt een datalek uiterlijk binnen 72 uur nadat je het ontdekte. In Nederland doe je dat bij de <a href="https://www.autoriteitpersoonsgegevens.nl" rel="noopener">Autoriteit Persoonsgegevens</a>. Lukt 72 uur niet, dan meld je later en leg je uit waarom.</li>
          <li>Is het lek waarschijnlijk geen risico voor de mensen om wie het gaat, dan hoef je het niet te melden. Je moet het wel vastleggen in je eigen administratie.</li>
          <li>Is het risico voor die mensen waarschijnlijk hoog, bijvoorbeeld omdat wachtwoorden of betaalgegevens zijn gelekt, dan informeer je hen ook zelf, zonder onnodige vertraging.</li>
        </ul>
        <p><strong>Waarom dat belangrijk is:</strong> je klanten kunnen zich dan beschermen, bijvoorbeeld door hun wachtwoord te wijzigen of alert te zijn op nepmails. Twijfel je of jouw situatie een melding nodig heeft? Vraag het dan aan een jurist of privacyadviseur; dit artikel is geen juridisch advies.</p>

        <h2 id="voorkomen">Hoe voorkom je dat je website opnieuw gehackt wordt?</h2>
        <p>De meeste websites worden niet gehackt door iemand die het op jou gemunt heeft, maar door automatische programma&apos;s die het internet afzoeken naar bekende zwakke plekken. Bij WordPress zitten die vooral in plugins: in 2025 werden 11.334 nieuwe kwetsbaarheden gevonden, waarvan 91% in plugins, 9% in thema&apos;s en maar 6 in WordPress zelf (<a href="https://www.patchstack.com/whitepaper/state-of-wordpress-security-in-2026/" rel="noopener">Patchstack, State of WordPress Security in 2026</a>). De beste bescherming is daarom saai, maar werkt:</p>
        <ul>
          <li><strong>Houd alles up-to-date.</strong> CMS, plugins en thema&apos;s, liefst met automatische updates. Een update dicht vaak precies het gat waar die programma&apos;s naar zoeken.</li>
          <li><strong>Ruim op.</strong> Verwijder plugins en thema&apos;s die je niet gebruikt; ook uitgeschakelde plugins kunnen een lek bevatten.</li>
          <li><strong>Sterke, unieke wachtwoorden en tweestapsverificatie</strong> voor iedereen met een beheerdersaccount.</li>
          <li><strong>Automatische back-ups die niet op dezelfde server staan.</strong> Gaat het mis, dan heb je een schone versie om op terug te vallen.</li>
          <li><strong>Controleer je site regelmatig</strong>, bijvoorbeeld elke maand met een <Scan />, zodat je een probleem ziet voordat Google of je klanten het zien.</li>
        </ul>
        <p>Je webbouwer kun je vragen: &quot;Staan automatische updates en back-ups buiten de server aan, en heeft elke beheerder tweestapsverificatie?&quot; Wil je weten welke zwakke plekken het vaakst misgaan en hoe je ze dichtzet? Lees <Link href="/artikelen/meest-voorkomende-website-lekken">de meest voorkomende zwakke plekken in websites</Link>.</p>

        <h2 id="hulp">Wanneer heb je professionele hulp nodig?</h2>
        <p>Komt de hack na het opschonen terug, gaat het om een webshop met klantgegevens, of weet je niet wie je site gebouwd heeft? Laat het dan door een specialist uitzoeken. Wat zoiets kost en wanneer een scan genoeg is, lees je in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost voor een kleine ondernemer</Link>. Wil je hulp bij het oplossen van wat de scan vindt, <Link href="/contact">laat het ons weten</Link>.</p>
        <p>Twijfel je nu nog of er iets mis is? Begin met een <Scan /> van je eigen site. Je ziet dan waar het goed zit en wat beter kan.</p>
      </>
    ),
  },
  {
    slug: 'ssl-certificaat-en-https-uitleg',
    titel: 'SSL, HTTPS en het slotje in gewone taal',
    seotitel: 'SSL-certificaat testen en "Niet veilig" oplossen',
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
        <p>Zie je geen grijze melding in de adresbalk, maar een rood scherm met &quot;Misleidende website&quot; of &quot;Gevaarlijke website&quot;? Dat gaat niet over het slotje: dan heeft Google iets verdachts op je site gevonden. Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>
        <p>Met de <Scan /> van Hackwijzer zie je in één keer welke van deze punten bij jouw site spelen.</p>

        <h2>Is een gratis SSL-certificaat veilig genoeg?</h2>
        <p>Ja. Een gratis certificaat van Let&apos;s Encrypt versleutelt precies even sterk als een betaald certificaat. Betaalde certificaten geven soms extra controle op de identiteit van je bedrijf of een verzekering, maar browsers tonen dat verschil al jaren niet meer. Voor bijna elke kleine ondernemer of particulier is gratis prima. Let wel op één ding: gratis certificaten zijn 90 dagen geldig of korter. Automatisch verlengen moet dus aanstaan.</p>

        <h2>Wat is HSTS en moet ik het instellen?</h2>
        <p>HSTS is een instructie die je website aan de browser geeft: &quot;kom hier voortaan alleen nog via https binnen&quot;. De browser onthoudt dat, en weigert daarna een onbeveiligde verbinding. Dat beschermt bezoekers tegen een aanvaller die probeert ze naar de onbeveiligde versie te lokken.</p>
        <p>Het is één regel die je webbouwer of hostingpartij toevoegt: <code>Strict-Transport-Security: max-age=31536000</code>. Zet het pas aan als je hele site goed via https werkt, want de browser onthoudt het een jaar. Voeg <code>includeSubDomains</code> alleen toe als ook al je subdomeinen (zoals mail.jouwdomein.nl of shop.jouwdomein.nl) via https werken. HSTS is één van de beveiligingsinstellingen uit <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>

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
    seotitel: 'De 5 meest voorkomende website-lekken',
    kort: 'De 5 meest voorkomende zwakke plekken',
    omschrijving: 'Verouderde plugins, ontbrekende beveiligingsinstellingen en meer: de vijf zwakke plekken die het vaakst misgaan, in gewone taal uitgelegd.',
    bijgewerkt: '19 december 2026',
    iso: '2026-12-19',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> de meeste websites worden niet gehackt door slimme trucs, maar door vijf bekende zwakke plekken: verouderde software, zwakke wachtwoorden, een slotje dat niet goed staat, ontbrekende beveiligingsinstellingen en software die te veel over zichzelf vertelt. Bijna allemaal zijn ze snel op te lossen.</p>

        <h2>1. Verouderde software en plugins</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Elke keer dat er een lek in WordPress, een plugin of PHP wordt gevonden, komt er een update. Tegelijk wordt het lek openbaar. Hackers laten daarna programma&apos;s het hele internet afzoeken naar sites die die update nog niet hebben. Jij hoeft dus geen doelwit te zijn: je bent gewoon één van de vele sites die toevallig nog openstaat.</p>
        <p><strong>Wat kun je nu doen?</strong> Zet automatische updates aan voor je CMS en plugins. Verwijder plugins die je niet gebruikt. Vraag je hostingpartij welke PHP-versie je site draait: PHP 8.1 en ouder krijgen geen beveiligingsupdates meer, en vanaf 1 januari 2027 geldt dat ook voor PHP 8.2. Vraag dus om PHP 8.3 of nieuwer. Lees ook <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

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
        <p><strong>Wat kun je nu doen?</strong> Doe een <Scan /> en stuur het rapport naar je webbouwer. Voor de meeste headers is het één regel in de serverinstellingen. Op de pagina <Link href="/scanner">hoe we scannen</Link> zie je precies welke headers we controleren.</p>

        <h2>5. Software die te veel over zichzelf vertelt</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Veel servers sturen standaard mee welke software en welke versie ze gebruiken, bijvoorbeeld <code>Apache/2.4.41</code> of <code>PHP/7.4</code>. Daarmee kan iedereen, ook een hacker, zien welke van je software verouderd is. Zo zien hackers welke software je site gebruikt: ze hoeven het alleen maar te lezen.</p>
        <p><strong>Wat kun je nu doen?</strong> Laat je hostingpartij of webbouwer de versienummers verbergen. Belangrijker nog: zorg dat de software up-to-date is, dan maakt het minder uit wat er zichtbaar is.</p>

        <h2>Website beveiligen zonder technische kennis</h2>
        <p>Je hoeft dit niet allemaal zelf te kunnen. Wel helpt het als je weet wat je moet vragen. Daarvoor is Hackwijzer gemaakt: je doet een <Scan />, krijgt een cijfer van A tot F met uitleg per punt, en stuurt de link naar je webbouwer of hostingpartij. Die weet dan precies wat er moet gebeuren. Wil je weten wat professionele hulp kost? Lees <Link href="/artikelen/kosten-website-beveiligen-mkb">wat het kost om je website te beveiligen</Link>.</p>
      </>
    ),
  },
  {
    slug: 'kosten-website-beveiligen-mkb',
    titel: 'Wat kost website-beveiliging? Van gratis scan tot pentest',
    seotitel: 'Wat kost een pentest of website-beveiliging?',
    kort: 'Wat kost website-beveiliging?',
    omschrijving: 'Wat kost een pentest, en heb je die als kleine ondernemer nodig? Eerlijk overzicht van gratis scan tot ethische hacker, met prijzen en een checklist.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> de basis van website-beveiliging kost een kleine ondernemer weinig tot niets: een gratis scan, automatische updates, back-ups en tweestapsverificatie (inloggen met een extra code op je telefoon). Een pentest, waarbij een ethische hacker met jouw toestemming echt probeert in te breken, kost in Nederland vanaf ongeveer € 1.000 voor een kleine test van een dag. Een grondige test van een webshop of klantportaal kost volgens vergelijkingssites € 4.000 tot € 12.000 zonder btw.</p>
        <p>Heb je een gewone bedrijfssite zonder inlog of betalingen? Dan heb je meestal geen pentest nodig.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#kosten-overzicht">Wat kost website-beveiliging voor een kleine ondernemer?</a></li>
            <li><a href="#pentest-kosten">Wat kost een pentest?</a></li>
            <li><a href="#scan-of-pentest">Wat is het verschil tussen een scan en een pentest?</a></li>
            <li><a href="#pentest-nodig">Heb ik als kleine ondernemer een pentest nodig?</a></li>
            <li><a href="#gratis-zelf">Wat kun je gratis zelf doen?</a></li>
            <li><a href="#checklist">Checklist website-beveiliging voor het mkb</a></li>
            <li><a href="#hoe-vaak">Hoe vaak moet je je website laten controleren?</a></li>
            <li><a href="#wie-helpt">Wie kan mijn website veilig maken?</a></li>
            <li><a href="#aansprakelijk">Ben ik aansprakelijk als mijn website gehackt wordt?</a></li>
            <li><a href="#hackwijzer">Wat biedt Hackwijzer?</a></li>
          </ol>
        </nav>

        <h2 id="kosten-overzicht">Wat kost website-beveiliging voor een kleine ondernemer?</h2>
        <p>Er zijn grofweg vier niveaus. Je hoeft niet alles te doen: de meeste kleine websites zijn met de eerste twee al goed geholpen.</p>
        <table>
          <thead><tr><th>Niveau</th><th>Wat het is</th><th>Wat het kost (stand: december 2026)</th></tr></thead>
          <tbody>
            <tr><td><strong>Zelf checken</strong></td><td>Een scan van buitenaf. Die laat zien wat iedere bezoeker, en dus ook een hacker, kan zien: het slotje, serverinstellingen, verouderde software en je mailinstellingen.</td><td>Gratis, bijvoorbeeld met de <Scan /> van Hackwijzer of de test van Internet.nl</td></tr>
            <tr><td><strong>De basis laten regelen</strong></td><td>Je webbouwer of hostingpartij zet automatische updates, back-ups en tweestapsverificatie aan en lost de punten uit de scan op.</td><td>Vaak al in je onderhoudscontract, anders een paar uur werk tegen het uurtarief van je webbouwer</td></tr>
            <tr><td><strong>Een diepere check of bewaking</strong></td><td>Er wordt verder gekeken dan de buitenkant, of je site wordt regelmatig opnieuw gecontroleerd zodat je een seintje krijgt als er iets verandert.</td><td>Verschilt sterk per aanbieder</td></tr>
            <tr><td><strong>Pentest door een ethische hacker</strong></td><td>Een specialist probeert met schriftelijke toestemming echt binnen te komen, ook achter de inlogpagina en in de code.</td><td>Vanaf ongeveer € 1.000 voor een kleine test; een grondige test van een webapplicatie € 4.000 tot € 12.000 zonder btw</td></tr>
          </tbody>
        </table>
        <p>De bedragen zijn een indicatie op basis van Nederlandse aanbieders en vergelijkingssites (bronnen hieronder). Wat jij betaalt, hangt af van de grootte van je site, de aanbieder en wat er precies getest wordt.</p>

        <h2 id="pentest-kosten">Wat kost een pentest?</h2>
        <p>Een pentest (kort voor penetratietest) is handwerk. Een specialist bekijkt je site zoals een aanvaller dat zou doen, probeert zwakke plekken echt te gebruiken en schrijft daar een rapport over. Je betaalt dus vooral voor tijd en ervaring.</p>
        <ul>
          <li><strong>Kleine pentest:</strong> volgens de <a href="https://www.kvk.nl/veilig-zakendoen/zo-houdt-een-pentest-je-bedrijf-veilig/" rel="noopener">KVK</a> kost een kleine pentest rond de duizend euro en duurt die ongeveer een dag. Is de test uitgebreider, dan kan het bedrag oplopen tot duizenden of tienduizenden euro&apos;s.</li>
          <li><strong>Uurtarief:</strong> vergelijkingssite <a href="https://ibgids.nl/blog/wat-kost-een-penetratietest-prijzen-en-doorlooptijd" rel="noopener">IBgids</a> noemt in augustus 2026 € 125 tot € 250 per uur, of € 1.000 tot € 2.000 per dag, zonder btw.</li>
          <li><strong>Webapplicatie, zoals een webshop of klantportaal:</strong> meestal 3 tot 5 testdagen. IBgids noemt daarvoor € 6.000 tot € 12.000; <a href="https://grckompas.nl/beste-pentestbedrijven-nederland/" rel="noopener">GRC Kompas</a> noemt € 4.000 tot € 7.500 voor een test van buitenaf, zonder voorkennis. Een hertest om te controleren of alles is opgelost, kost daar nog eens € 1.500 tot € 3.000.</li>
          <li><strong>Doorlooptijd:</strong> van eerste gesprek tot rapport ben je volgens IBgids vaak 2 tot 4 weken verder.</li>
        </ul>
        <div className="notice"><p><strong>Goed om te weten:</strong> wordt je voor een paar honderd euro een &quot;pentest&quot; aangeboden, vraag dan door. IBgids schrijft dat een volwaardige handmatige pentest voor enkele honderden euro&apos;s niet bestaat. Vaak gaat het dan om een geautomatiseerde scan. Daar is niets mis mee, zolang het maar zo heet en je er niet te veel voor betaalt.</p></div>

        <h2 id="scan-of-pentest">Wat is het verschil tussen een scan en een pentest?</h2>
        <p>Een <strong>scan</strong> is een geautomatiseerde controle. Een programma loopt in korte tijd een vaste lijst punten na: is het certificaat geldig, staan de beveiligingsinstellingen aan, draait er verouderde software? De gratis scan van Hackwijzer kijkt alleen naar de buitenkant, net als iedere bezoeker. Hij breekt nergens in.</p>
        <p>Een <strong>pentest</strong> gaat verder. Een mens denkt mee als een aanvaller, combineert kleine fouten tot een groter probleem en kijkt ook achter de inlogpagina, bijvoorbeeld of een klant de bestellingen van een andere klant kan zien. Dat kan geen scan.</p>
        <p>Waarom dat ertoe doet: veel hacks bij kleine websites komen binnen via bekende, makkelijk te vinden zwakke plekken, zoals verouderde plugins of een verlopen certificaat. Die vind je al met een scan. Het is zonde om duizenden euro&apos;s aan een pentest uit te geven als die eenvoudige dingen nog niet op orde zijn. Welke dat zijn, lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de meest voorkomende zwakke plekken in websites</Link>.</p>

        <h2 id="pentest-nodig">Heb ik als kleine ondernemer een pentest nodig?</h2>
        <p>Meestal niet, of in elk geval niet als eerste stap. Kijk wat bij jouw site past:</p>
        <ul>
          <li><strong>Informatieve site zonder inlog of betalingen</strong> (zzp&apos;er, vereniging, hobby): een gratis scan plus automatische updates en back-ups is meestal genoeg. Controleer elke maand even.</li>
          <li><strong>Site met contactformulier of nieuwsbriefaanmelding:</strong> je verwerkt persoonsgegevens, zoals namen en mailadressen. Zorg dat de basis aantoonbaar op orde is en dat iemand verantwoordelijk is voor updates.</li>
          <li><strong>Webshop of site met klantaccounts:</strong> laat behalve de buitenkant ook de plugins en de inlogpagina controleren, en laat de site regelmatig bewaken. Een pentest kan zinvol zijn als je eigen software laat bouwen of veel bestellingen verwerkt.</li>
          <li><strong>Gevoelige gegevens, zoals medische of financiële informatie, of een klant die erom vraagt:</strong> een pentest door een specialist, bijvoorbeeld eens per jaar of na een grote verbouwing van je site.</li>
        </ul>
        <p>Ter vergelijking: volgens het <a href="https://www.cbs.nl/nl-nl/nieuws/2026/22/minder-bedrijven-met-cyberincident-vooral-grote-bedrijven-weerbaarder" rel="noopener">CBS</a> had in 2024 1 procent van de kleine bedrijven (2 tot 10 werkzame personen) een cyberincident door een aanval van buitenaf dat ook kosten opleverde, en nog eens 2 procent een incident zonder kosten. Het CBS spreekt van een cyberincident als een bedrijf echt gevolgen merkt van een aanval. De kans is dus klein, maar niet nul. Daarom is een goedkope basis voor iedereen verstandig, en een dure pentest alleen voor wie er echt veel te verliezen heeft.</p>

        <h2 id="gratis-zelf">Wat kun je gratis zelf doen?</h2>
        <p>Een groot deel van de beveiliging kost geen geld, alleen een beetje aandacht. Het Nationaal Cyber Security Centrum (NCSC) zet de basis op een rij in <a href="https://www.ncsc.nl/beginnen-met-cybersecurity" rel="noopener">beginnen met cybersecurity</a>:</p>
        <ol>
          <li><strong>Updaten.</strong> Updates dichten bekende lekken. Zet automatische updates aan voor je CMS (het systeem waarmee je de site beheert, zoals WordPress), plugins en thema&apos;s.</li>
          <li><strong>Back-ups maken.</strong> Het NCSC raadt de 3-2-1-methode aan: drie kopieën, op twee soorten opslag, waarvan één op een andere plek. Gaat er iets mis, dan zet je gewoon een schone versie terug.</li>
          <li><strong>Sterke wachtwoorden en inloggen in twee stappen.</strong> Een wachtwoordmanager onthoudt unieke wachtwoorden voor je. Tweestapsverificatie (naast je wachtwoord een code op je telefoon) houdt iemand met een gestolen wachtwoord buiten.</li>
          <li><strong>Je site laten scannen.</strong> Met de <Scan /> van Hackwijzer zie je in een minuut hoe je site er van buiten voor staat, met per punt uitleg in gewone taal. <a href="https://internet.nl/" rel="noopener">Internet.nl</a>, een initiatief van de internetgemeenschap en de Nederlandse overheid, test of je site en mail moderne standaarden gebruiken.</li>
          <li><strong>Je bedrijf als geheel bekijken.</strong> De <a href="https://tools.ncsc.nl/cyberveilig-check/" rel="noopener">Cyberveilig Check voor mkb en zzp</a> van het NCSC laat je in ongeveer vijf minuten zien wat je vandaag zelf kunt doen, ook buiten je website.</li>
        </ol>

        <h2 id="checklist">Checklist website-beveiliging voor het mkb</h2>
        <p>Loop dit lijstje na, of stuur het naar je webbouwer met de vraag welke punten al geregeld zijn.</p>
        <table>
          <thead><tr><th>Punt</th><th>Waarom</th><th>Wie regelt het meestal</th></tr></thead>
          <tbody>
            <tr><td>Geldig certificaat dat automatisch verlengt</td><td>Anders zien bezoekers &quot;Niet veilig&quot; en haken ze af</td><td>Hostingpartij</td></tr>
            <tr><td>Alle bezoekers automatisch naar https</td><td>Dan gaat er nooit iets onversleuteld over de lijn</td><td>Hostingpartij of webbouwer</td></tr>
            <tr><td>CMS, plugins en thema&apos;s automatisch bijgewerkt</td><td>Verouderde software is een van de meest gebruikte ingangen</td><td>Webbouwer</td></tr>
            <tr><td>Ongebruikte plugins en oude beheerders weg</td><td>Wat er niet is, kan ook niet lekken</td><td>Jij of je webbouwer</td></tr>
            <tr><td>Unieke wachtwoorden en tweestapsverificatie</td><td>Een gestolen wachtwoord is dan niet genoeg</td><td>Jij, voor elke beheerder</td></tr>
            <tr><td>Back-ups op een andere plek dan je website</td><td>Na een hack of fout zet je een schone versie terug</td><td>Hostingpartij of webbouwer</td></tr>
            <tr><td>Beveiligingsinstellingen (security headers: instructies van je site aan de browser van bezoekers) aan</td><td>Ze maken veelvoorkomende aanvallen via de browser lastiger</td><td>Webbouwer</td></tr>
            <tr><td>SPF en DMARC voor je maildomein (instellingen waarmee ontvangers controleren of een mail echt van jou komt)</td><td>Ze maken het moeilijker om nepmail uit jouw naam te sturen</td><td>Hostingpartij of mailprovider</td></tr>
            <tr><td>Elke maand een controle</td><td>Een certificaat verloopt of een plugin raakt verouderd zonder dat je het merkt</td><td>Jij, met een <Scan /> (<Link href="/scanner">zo werkt onze scanner</Link>)</td></tr>
          </tbody>
        </table>
        <p>Meer over het slotje en https lees je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">waarom er &quot;niet veilig&quot; bij je website staat</Link>.</p>

        <h2 id="hoe-vaak">Hoe vaak moet je je website laten controleren?</h2>
        <p>Voor de meeste kleine sites is één keer per maand een goede gewoonte, plus na elke grote wijziging, zoals een nieuw thema, een nieuwe plugin of een verhuizing naar een andere hostingpartij. Waarom maandelijks: er komen steeds nieuwe lekken in bestaande software bij, en een certificaat of instelling kan zonder waarschuwing stoppen met werken. Een pentest is veel minder vaak nodig. Wie er een laat doen, kiest vaak voor eens per jaar of na een grote verbouwing van de site; vraag je aanbieder wat bij jouw site past.</p>

        <h2 id="wie-helpt">Wie kan mijn website veilig maken?</h2>
        <p>Begin bij je eigen webbouwer of hostingpartij. Zij hebben toegang, kennen je site en kunnen de meeste punten snel oplossen. Je kunt ze dit sturen:</p>
        <div className="notice"><p>&quot;Ik heb mijn website [jouwdomein.nl] laten scannen en wil de beveiliging op orde hebben. Kun je nagaan of automatische updates, back-ups buiten de server en tweestapsverificatie voor alle beheerders aanstaan, en de punten uit het rapport oplossen? Laat je me vooraf weten hoeveel tijd dat kost?&quot;</p></div>
        <p>Heb je geen vaste webbouwer meer, of wil je een grondige test? Dan kun je een ethische hacker of pentestbedrijf inhuren. Let daarbij op deze punten:</p>
        <ul>
          <li><strong>Schriftelijke afspraken:</strong> wat er getest wordt, wanneer, en dat jij daar toestemming voor geeft. Een betrouwbare partij begint nooit zonder.</li>
          <li><strong>Een vaste prijs of duidelijk aantal dagen</strong>, zodat je niet voor verrassingen komt te staan.</li>
          <li><strong>Een rapport in begrijpelijke taal</strong>, met per probleem hoe ernstig het is en wat er moet gebeuren.</li>
          <li><strong>Een hertest</strong>: vraag of die in de prijs zit, of wat die kost.</li>
          <li><strong>Wie het oplost:</strong> een pentester vindt problemen, maar lost ze meestal niet op. Dat blijft werk voor je webbouwer.</li>
        </ul>

        <h2 id="aansprakelijk">Ben ik aansprakelijk als mijn website gehackt wordt?</h2>
        <p>Verwerk je persoonsgegevens, zoals namen en mailadressen uit een contactformulier of klantgegevens in een webshop? Dan moet je volgens artikel 32 van de AVG &quot;passende technische en organisatorische maatregelen&quot; nemen. Wat passend is, hangt volgens dat artikel onder meer af van de stand van de techniek, de kosten en het risico voor de mensen om wie het gaat. Een kleine vereniging hoeft dus niet hetzelfde te doen als een ziekenhuis. Wat precies passend is, wordt per geval beoordeeld; de basis uit de checklist hierboven is een redelijk vertrekpunt.</p>
        <p>Kort gezegd: jij bent verantwoordelijk voor de beveiliging van de gegevens die je via je website verzamelt, ook als je webbouwer of hostingpartij het technische werk doet. Of een hack ook gevolgen heeft, zoals een boete of een schadeclaim, hangt af van de situatie.</p>
        <p>Wordt je site gehackt en lekken er persoonsgegevens, dan moet je dat volgens de <a href="https://edpb.europa.eu/sme-data-protection-guide/data-breaches_nl" rel="noopener">mkb-gids van de Europese privacytoezichthouders (EDPB)</a> uiterlijk binnen 72 uur nadat je het lek ontdekt melden bij de Autoriteit Persoonsgegevens, en bij een hoog risico ook aan de mensen zelf. Kun je laten zien dat je de basis op orde had en regelmatig controleerde, dan sta je sterker. Dit is geen juridisch advies: twijfel je, vraag het dan na bij een jurist. Wat je doet als het al mis is, lees je in <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="hackwijzer">Wat biedt Hackwijzer?</h2>
        <p>Begin met de <Scan />. Die is gratis, je hebt geen account nodig en je krijgt binnen een minuut een cijfer van A tot F met uitleg per punt die je zo naar je webbouwer kunt sturen. Binnenkort komt daar een volledige check bij van € 39 eenmalig, die ook achter de voordeur kijkt, zoals bekende lekken in je plugins (uitbreidingen van je website) en bestanden die per ongeluk openstaan. Die check is er nog niet, maar na je gratis scan kun je je alvast aanmelden. Dat kan ook voor maandelijkse bewaking of hulp bij het oplossen; daarvan hoor je de prijs zodra ze starten. Vragen? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
