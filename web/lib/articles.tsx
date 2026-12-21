import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Onderwerp } from './onderwerpen';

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
  /** Optioneel onderwerp voor label, kleur en icoon op /artikelen (zie lib/onderwerpen.ts). Standaard 'basis'. */
  onderwerp?: Onderwerp;
  inhoud: () => ReactNode;
};

const Scan = () => <Link href="/">gratis scan</Link>;

export const ARTICLES: Article[] = [
  {
    slug: 'hoe-veilig-is-mijn-website',
    onderwerp: 'basis',
    titel: 'Hoe veilig is mijn website? Zo test je het in twee delen',
    seotitel: 'Hoe veilig is mijn website? Zo test je het',
    kort: 'Hoe veilig is mijn website?',
    omschrijving: 'Is je website veilig of hackbaar? Lees wat een gratis scan wel en niet ziet, welke uitslag je eerst aanpakt en wat je je webbouwer vraagt.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> hoe veilig je website is, test je in twee delen. Een gratis scan laat in een minuut zien of de buitenkant klopt: het slotje, de beveiligingsinstellingen en zichtbaar verouderde software. De binnenkant (updates, wachtwoorden, back-ups en wie er toegang heeft) ziet een scan van buitenaf niet. Die check je met vijf vragen aan je webbouwer. Zijn beide delen op orde, dan heb je de belangrijkste dingen goed geregeld. Een garantie dat je nooit gehackt wordt, bestaat niet.</p>

        <p>Misschien kreeg je een vreemde mail, zag je &quot;Niet veilig&quot; in de adresbalk (meestal een probleem met het slotje, daarover verderop meer), of vraag je je gewoon af of het wel goed zit. In dit artikel lees je hoe je dat zelf uitzoekt, zonder technische kennis. Je leest wat een scan wel en niet ziet, welke uitslag je eerst aanpakt, en je krijgt een bericht dat je zo naar je webbouwer kunt sturen.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#hackbaar">Is mijn website hackbaar?</a></li>
            <li><a href="#testen">Hoe test je gratis hoe veilig je website is?</a></li>
            <li><a href="#tools">Welke gratis tools zijn er, en wat doen ze?</a></li>
            <li><a href="#niet-zien">Wat ziet een scan niet?</a></li>
            <li><a href="#vragen">Hoe weet ik of mijn website goed beveiligd is? Vijf vragen</a></li>
            <li><a href="#uitslag">Je uitslag: wat pak je eerst aan?</a></li>
            <li><a href="#hoe-vaak">Hoe vaak moet je je website testen?</a></li>
          </ol>
        </nav>

        <h2 id="hackbaar">Is mijn website hackbaar?</h2>
        <p>Eerlijk antwoord: elke website kan in principe gehackt worden. De vraag is vooral hoe makkelijk. De meeste hacks bij kleine sites zijn geen gerichte aanval. Aanvallers laten programma&apos;s het internet afzoeken naar sites met een bekend lek, zoals een plugin (een uitbreiding van je website) die al maanden geen update heeft gehad. Wie die bekende lekken dicht heeft, is voor zulke automatische aanvallen geen makkelijk doelwit.</p>
        <p>Daar zit ook het goede nieuws. Volgens het rapport van beveiligingsbedrijf Patchstack over 2025 zat <a href="https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/" rel="noopener">91 procent van de nieuwe lekken rond WordPress in plugins</a> en maar 6 lekken in WordPress zelf. Met bijwerken, goede wachtwoorden en een paar instellingen sluit je dus het grootste deel van de deuren. Je hoeft geen expert te zijn om te zorgen dat jouw site geen makkelijk doelwit is.</p>
        <p>Wil je weten welke zwakke plekken het vaakst misgaan? Lees dan <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken in websites</Link>.</p>

        <h2 id="testen">Hoe test je gratis hoe veilig je website is?</h2>
        <p>Een veiligheidscheck van je website begint met een scan van buitenaf. Dat werkt zo:</p>
        <ol>
          <li><strong>Vul je webadres in</strong> bij een gratis scanner, bijvoorbeeld de <Scan /> van Hackwijzer. Je hebt geen wachtwoord of account nodig.</li>
          <li><strong>De scanner opent je homepage zoals een gewone bezoeker</strong> en bekijkt wat de server (de computer waar je site op draait) meestuurt, plus openbare gegevens over je domein. Er wordt niets aangevallen of ingevuld. Andere pagina&apos;s, de inlog en een bestelproces bekijkt hij niet.</li>
          <li><strong>Je krijgt een uitslag</strong> met per onderdeel wat goed gaat en wat beter kan.</li>
        </ol>
        <p>Bij Hackwijzer controleert de scan onder meer:</p>
        <ul>
          <li><strong>Het slotje:</strong> is je SSL-certificaat (het bewijs dat gegevens versleuteld worden verstuurd) geldig, past het bij je adres en verloopt het niet binnenkort?</li>
          <li><strong>Doorsturen naar https:</strong> komt iemand die http:// typt netjes op https terecht, de beveiligde versie van je adres (met het slotje)?</li>
          <li><strong>Beveiligingsinstellingen</strong> (security headers): kleine regels die je server meestuurt en die de browser vertellen hoe streng hij moet zijn.</li>
          <li><strong>Verouderde software:</strong> zijn versies zichtbaar met bekende lekken van bijvoorbeeld WordPress (een veelgebruikt programma om websites mee te beheren), PHP (de programmeertaal waarin veel sites draaien) of jQuery (een veelgebruikt hulpscript)?</li>
          <li><strong>E-mail en domein:</strong> staan de instellingen goed die voorkomen dat anderen mail versturen alsof die van jouw domein komt (SPF en DMARC, twee instellingen die nepmail uit jouw naam lastiger maken)?</li>
        </ul>
        <p>Je krijgt een cijfer van A tot F en per punt uitleg in gewoon Nederlands. De volledige lijst staat op <Link href="/scanner">hoe we scannen</Link>.</p>

        <div className="notice"><p><strong>Goed om te weten:</strong> zoek je een manier om te controleren of een webshop betrouwbaar is voordat je iets koopt? Dat is een andere vraag. Een veiligheidsrapport zegt iets over de techniek van een site, niet over of de verkoper eerlijk is. Een mooi cijfer betekent dus niet dat je er veilig kunt bestellen.</p></div>

        <h2 id="tools">Welke gratis tools zijn er, en wat doen ze?</h2>
        <p>Er zijn meer goede, gratis scanners. Ze kijken elk naar iets anders. Een kort overzicht:</p>
        <table>
          <thead><tr><th>Tool</th><th>Waar kijkt hij naar?</th><th>Goed om te weten</th></tr></thead>
          <tbody>
            <tr><td><a href="https://internet.nl/test-site/" rel="noopener">Internet.nl</a></td><td>Moderne internetstandaarden: https, beveiligingsinstellingen en extra beveiligingen van je domeinnaam en internetverbinding, met afkortingen als DNSSEC en RPKI. Daar hoef je zelf niets mee, je webbouwer wel</td><td>Onafhankelijk en Nederlands; vrij technisch, je moet zelf uitzoeken wat je eraan doet</td></tr>
            <tr><td><a href="https://developer.mozilla.org/en-US/observatory" rel="noopener">MDN HTTP Observatory</a></td><td>Beveiligingsinstellingen (headers) van je site</td><td>Grondig, maar in het Engels en gericht op webbouwers</td></tr>
            <tr><td><a href="https://www.ssllabs.com/ssltest/" rel="noopener">SSL Labs</a></td><td>Hoe je https en versleuteling op de server zijn ingesteld</td><td>Zeer uitgebreid over het slotje, Engels, duurt een paar minuten</td></tr>
            <tr><td><Link href="/">Hackwijzer</Link></td><td>Slotje, doorsturen naar https, beveiligingsinstellingen, cookies (kleine bestandjes in je browser), zichtbare verouderde software, e-mailinstellingen</td><td>Eén cijfer, uitleg in gewoon Nederlands en per punt wat je kunt doen; het rapport kun je doorsturen naar je webbouwer</td></tr>
          </tbody>
        </table>
        <p>Het maakt niet zoveel uit welke je kiest. Belangrijker is dat je iets met de uitslag doet.</p>

        <h2 id="niet-zien">Wat ziet een scan niet?</h2>
        <p>Een scan van buitenaf kijkt naar de voordeur. Wat binnen gebeurt, ziet een scan van buitenaf niet. Dat is belangrijk om te weten, want een A betekent niet automatisch dat alles goed zit. Een scan ziet niet:</p>
        <ul>
          <li><strong>Of je plugins en thema&apos;s bijgewerkt zijn.</strong> De scan van Hackwijzer kijkt naar zichtbare versies van je server, PHP, WordPress en jQuery, niet naar je plugins of thema&apos;s.</li>
          <li><strong>Hoe sterk je wachtwoorden zijn</strong>, en of er tweestapsverificatie aanstaat (inloggen met een extra code op je telefoon).</li>
          <li><strong>Of er back-ups zijn</strong> en of die terug te zetten zijn.</li>
          <li><strong>Wie er allemaal kan inloggen</strong>, bijvoorbeeld een oud-medewerker of een vorige webbouwer.</li>
          <li><strong>Of je site al gehackt is.</strong> Een doorverwijzing die alleen bezoekers uit Google te zien krijgen, of verborgen spampagina&apos;s, vind je zo niet. Twijfel je daarover, lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</li>
        </ul>
        <p>Daarom is het tweede deel van de test net zo belangrijk: de vragen hieronder.</p>

        <h2 id="vragen">Hoe weet ik of mijn website goed beveiligd is? Vijf vragen</h2>
        <p>Je hoeft dit niet zelf te kunnen. Je moet het alleen kunnen vragen. Deze vijf vragen dekken de binnenkant. Krijg je op alle vijf een duidelijk &quot;ja&quot;, dan zit het meestal goed.</p>
        <ol>
          <li><strong>Worden WordPress, plugins en thema&apos;s minstens elke maand bijgewerkt?</strong> Waarom: een openbaar lek wordt snel misbruikt, en de meeste lekken zitten in plugins. Ongebruikte plugins kunnen beter helemaal weg. Gebruik je geen WordPress maar bijvoorbeeld Wix of Shopify? Dan regelt dat bedrijf de updates van het systeem zelf; vraag dan vooral naar losse apps of uitbreidingen die je hebt toegevoegd.</li>
          <li><strong>Staat tweestapsverificatie aan voor iedereen die kan inloggen?</strong> Waarom: dan heeft een gestolen of geraden wachtwoord alleen geen zin.</li>
          <li><strong>Is er elke dag een back-up, op een andere plek dan de website zelf, en is terugzetten ooit getest?</strong> Waarom: als het toch misgaat, kun je met een goede back-up je site meestal snel terugzetten.</li>
          <li><strong>Wie heeft toegang, en kan dat lijstje korter?</strong> Waarom: elk account is een extra deur. Accounts van mensen die niets meer met de site doen, kunnen weg.</li>
          <li><strong>Wordt de PHP-versie op de server nog ondersteund?</strong> Waarom: PHP is de programmeertaal waarin veel sites draaien. Een versie die geen beveiligingsupdates meer krijgt, blijft kwetsbaar, ook als de rest bijgewerkt is.</li>
        </ol>
        <p>Je kunt dit bericht zo naar je webbouwer of hostingpartij (het bedrijf waar je website draait) sturen:</p>
        <div className="notice">
          <p>Hoi, ik wil graag weten of onze website goed beveiligd is. Kun je deze vijf vragen beantwoorden? 1) Worden WordPress, plugins en thema&apos;s minstens maandelijks bijgewerkt, en zijn ongebruikte plugins verwijderd? 2) Staat tweestapsverificatie aan voor alle beheerders? 3) Is er een dagelijkse back-up op een andere plek, en is terugzetten getest? 4) Wie heeft er een account, en kunnen oude accounts weg? 5) Welke PHP-versie draait er, en krijgt die nog beveiligingsupdates? Ik heb ook een gratis scan gedaan; de uitslag stuur ik mee. Bedankt!</p>
        </div>
        <p>Heb je geen webbouwer, of beheer je de site als vrijwilliger zelf? Dan zijn dit precies de vijf dingen om in je agenda te zetten. Waar je terechtkunt als je het niet zelf wilt of kunt, lees je in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</p>

        <h2 id="uitslag">Je uitslag: wat pak je eerst aan?</h2>
        <p>Niet elk punt in een rapport is even belangrijk. Deze volgorde helpt:</p>
        <table>
          <thead><tr><th>Wat de scan vindt</th><th>Hoe dringend?</th><th>Waarom</th></tr></thead>
          <tbody>
            <tr><td>Geen werkende https, of een verlopen of ongeldig certificaat</td><td>Vandaag</td><td>Bezoekers krijgen een waarschuwing en gegevens gaan onversleuteld over het internet. Bij Hackwijzer geeft dit altijd een F. Dat klinkt erger dan het vaak is: meestal is het één instelling of een certificaat dat vernieuwd moet worden. Zie <Link href="/artikelen/ssl-certificaat-en-https-uitleg">alles over het slotje</Link>.</td></tr>
            <tr><td>Verouderde software met bekende lekken</td><td>Deze week</td><td>Dit is waar geautomatiseerde aanvallen naar zoeken. Stuur de uitslag naar je webbouwer en vraag om bijwerken naar een versie die nog updates krijgt.</td></tr>
            <tr><td>Oude versleuteling (TLS 1.0 of 1.1, verouderde manieren om de verbinding te beveiligen) of geen doorsturen naar https</td><td>Binnen een maand</td><td>Niet acuut, wel verouderd; meestal een kleine instelling bij je hostingpartij.</td></tr>
            <tr><td>Ontbrekende beveiligingsinstellingen, cookies (kleine bestandjes die je browser onthoudt) zonder extra beveiligingsinstellingen, ontbrekende SPF of DMARC</td><td>Bij de volgende onderhoudsronde</td><td>Extra beschermlagen. Samen maken ze verschil, los zijn ze zelden het probleem.</td></tr>
          </tbody>
        </table>
        <p>Zo voorkom je dat je van een lange lijst schrikt. Begin bovenaan en werk naar beneden. Een paar punten onderaan open is heel normaal. Toen het CBS in 2020 de websites van zo&apos;n 12.000 Nederlandse bedrijven liet testen op moderne beveiligingsstandaarden, scoorden die <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/veiligheid-van-websites-van-bedrijven-2020/4-conclusies" rel="noopener">gemiddeld ongeveer 60 procent</a> op de test van Internet.nl (CBS, gepubliceerd in 2022).</p>

        <h2 id="hoe-vaak">Hoe vaak moet je je website testen?</h2>
        <p>Doe de scan in elk geval na elke grote wijziging, zoals een nieuwe hostingpartij, een nieuw thema of een nieuwe webbouwer. Daarnaast is één keer per maand een goed ritme, bijvoorbeeld op de dag dat de updates worden gedaan. Certificaten verlopen namelijk ook als niemand iets verandert. En stel de vijf vragen hierboven een keer per jaar opnieuw, want mensen, plugins en afspraken veranderen.</p>
        <p>Begin vandaag met de <Scan /> van je eigen site. Je krijgt binnen een minuut een cijfer en per punt wat je kunt doen. Dat rapport kun je doorsturen naar je webbouwer. Wil je dat iemand meekijkt bij wat je niet zelf kunt oplossen? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
  {
    slug: 'website-gehackt-controleren',
    onderwerp: 'gehackt',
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
          <li><strong>Controleer je site regelmatig</strong>, bijvoorbeeld elke maand met een <Scan />, zodat je een probleem ziet voordat Google of je klanten het zien. Wat zo&apos;n scan wel en niet ziet, lees je in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe veilig is mijn website?</Link></li>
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
    onderwerp: 'slotje',
    titel: 'SSL, HTTPS en het slotje in gewone taal',
    seotitel: 'SSL-certificaat testen en "Niet veilig" oplossen',
    kort: 'SSL, HTTPS en het slotje',
    omschrijving: 'Wat is een SSL-certificaat, waarom staat er "Niet veilig" bij je website en hoe los je het op? Gratis testen, foutmeldingen en HSTS in gewone taal.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> HTTPS zorgt dat alles tussen je bezoeker en je website versleuteld wordt verstuurd. Daarvoor heb je een SSL-certificaat nodig (tegenwoordig heet dat officieel TLS). Zonder certificaat, of met een verlopen certificaat, zet de browser &quot;Niet veilig&quot; bij je site. Een goed certificaat is bij de meeste hostingpartijen gratis, zolang het automatisch verlengt.</p>

        <p>Het slotje in de adresbalk is vaak het eerste waar bezoekers op letten. In dit artikel lees je wat https precies doet, waarom er &quot;Niet veilig&quot; bij je site kan staan, hoe je gratis test of alles goed staat en wat je doet bij een foutmelding. Bij elke stap staat waarom het belangrijk is, en waar het kan een bericht dat je zo naar je hostingpartij kunt sturen.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#http-https">Wat is het verschil tussen http en https voor mijn bedrijf?</a></li>
            <li><a href="#hoe-werkt">Hoe werkt https, in het kort?</a></li>
            <li><a href="#niet-veilig">Waarom staat er &quot;Niet veilig&quot; bij mijn website?</a></li>
            <li><a href="#testen">Hoe test je gratis of je SSL-certificaat goed is?</a></li>
            <li><a href="#foutmelding">Welke SSL-foutmelding zie je, en wat betekent die?</a></li>
            <li><a href="#verlopen">Verlopen SSL-certificaat oplossen in 3 stappen</a></li>
            <li><a href="#gratis">Is een gratis SSL-certificaat veilig genoeg?</a></li>
            <li><a href="#hsts">Wat is HSTS en moet ik het instellen?</a></li>
            <li><a href="#oude-versleuteling">Wat is oude versleuteling (TLS 1.0 en 1.1)?</a></li>
          </ol>
        </nav>

        <h2 id="http-https">Wat is het verschil tussen http en https voor mijn bedrijf?</h2>
        <p>Bij <strong>http</strong> gaat alles wat een bezoeker invult als leesbare tekst over het internet. Iedereen die tussen de bezoeker en jouw server zit, bijvoorbeeld op een openbaar wifinetwerk, kan meelezen en zelfs iets aan de pagina veranderen. Bij <strong>https</strong> wordt dat versleuteld: een meelezer ziet alleen onleesbare tekens.</p>
        <p>Voor je bedrijf betekent dat:</p>
        <ul>
          <li>Contactformulieren, inloggegevens en bestellingen zijn beschermd onderweg.</li>
          <li>Bezoekers zien geen waarschuwing, en vertrouwen je site meer.</li>
          <li>Veel moderne browserfuncties werken alleen nog via https.</li>
          <li>Verwerk je persoonsgegevens, zoals namen en mailadressen? Dan is versleuteling onderdeel van de basis die je op orde moet hebben. Meer daarover in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</li>
        </ul>
        <p>Let op: https beschermt het transport, niet de website zelf. Een site met een keurig slotje kan nog steeds verouderde plugins hebben of gehackt zijn. Het slotje is dus een begin, geen eindcijfer.</p>

        <h2 id="hoe-werkt">Hoe werkt https, in het kort?</h2>
        <p>Als een bezoeker je site opent, laat je server een certificaat zien. Dat is een soort digitaal paspoort, uitgegeven door een erkende partij (bijvoorbeeld Let&apos;s Encrypt). De browser controleert drie dingen:</p>
        <ol>
          <li><strong>Is het certificaat nog geldig?</strong> Elk certificaat heeft een einddatum.</li>
          <li><strong>Hoort het bij dit adres?</strong> Een certificaat voor jouwdomein.nl geldt niet vanzelf voor www.jouwdomein.nl of shop.jouwdomein.nl.</li>
          <li><strong>Is het uitgegeven door een partij die de browser vertrouwt?</strong> Een zelfgemaakt certificaat wordt niet vertrouwd.</li>
        </ol>
        <p>Klopt alles, dan spreken browser en server een geheime sleutel af en gaat de rest van het gesprek versleuteld. Klopt één van de drie niet, dan krijgt de bezoeker een waarschuwing.</p>

        <h2 id="niet-veilig">Waarom staat er &quot;Niet veilig&quot; bij mijn website?</h2>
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

        <h2 id="testen">Hoe test je gratis of je SSL-certificaat goed is?</h2>
        <p>Dat kan op drie manieren, van snel naar grondig:</p>
        <ol>
          <li><strong>Klik op het slotje</strong> (of het pictogram links van het adres) in je browser. Daar zie je of de verbinding beveiligd is, en via &quot;Certificaat&quot; tot wanneer het geldig is.</li>
          <li><strong>Doe een <Scan /></strong> van Hackwijzer. Die controleert in één keer of het certificaat geldig is en bij je adres hoort, hoe lang het nog geldig is, of bezoekers naar https worden doorgestuurd, of HSTS aanstaat en of je server nog oude versleuteling toestaat. Je krijgt per punt uitleg in gewone taal.</li>
          <li><strong>Test ook je mail en andere standaarden</strong> met <a href="https://internet.nl/" rel="noopener">Internet.nl</a>, een initiatief van de internetgemeenschap en de Nederlandse overheid.</li>
        </ol>
        <p>Waarom niet alleen naar het slotje kijken? Omdat het slotje alleen vertelt hoe het nú is. Het zegt niet dat het certificaat over een week verloopt, of dat de versie zonder www geen certificaat heeft.</p>

        <h2 id="foutmelding">Welke SSL-foutmelding zie je, en wat betekent die?</h2>
        <p>Krijgen bezoekers een volledig scherm met &quot;Je verbinding is niet privé&quot;? Onderaan staat dan vaak een code. Die vertelt je wat er mis is:</p>
        <table>
          <thead><tr><th>Melding (Chrome)</th><th>Wat het betekent</th><th>Wat je doet</th></tr></thead>
          <tbody>
            <tr><td><code>NET::ERR_CERT_DATE_INVALID</code></td><td>Het certificaat is verlopen (of de klok van de bezoeker staat verkeerd).</td><td>Vernieuwen en automatisch verlengen aanzetten.</td></tr>
            <tr><td><code>NET::ERR_CERT_COMMON_NAME_INVALID</code></td><td>Het certificaat hoort bij een ander adres.</td><td>Een certificaat aanvragen dat ook dit adres dekt, bijvoorbeeld met en zonder www.</td></tr>
            <tr><td><code>NET::ERR_CERT_AUTHORITY_INVALID</code></td><td>Het certificaat komt niet van een vertrouwde partij, bijvoorbeeld zelf gemaakt.</td><td>Een certificaat van een erkende partij gebruiken, zoals Let&apos;s Encrypt.</td></tr>
            <tr><td><code>ERR_SSL_VERSION_OR_CIPHER_MISMATCH</code></td><td>Server en browser hebben geen gezamenlijke, veilige versleuteling.</td><td>Hostingpartij vragen de TLS-instellingen bij te werken.</td></tr>
          </tbody>
        </table>
        <p>Firefox en Safari gebruiken andere woorden, maar de oorzaken zijn dezelfde. Zie je zo&apos;n melding alleen op één apparaat, kijk dan eerst of de datum en tijd daarop kloppen.</p>

        <h2 id="verlopen">Verlopen SSL-certificaat oplossen in 3 stappen</h2>
        <ol>
          <li>Log in bij je hostingpartij en zoek naar &quot;SSL&quot;, &quot;certificaat&quot; of &quot;Let&apos;s Encrypt&quot;.</li>
          <li>Vernieuw het certificaat of zet het opnieuw aan. Bij de meeste partijen duurt dat een paar minuten.</li>
          <li>Zet automatisch verlengen aan, en controleer met een <Scan /> of alles weer in orde is.</li>
        </ol>
        <p>Lukt het niet, of wil je het liever laten doen? Stuur dan dit bericht naar je hostingpartij:</p>
        <div className="notice"><p>&quot;Het SSL-certificaat van [jouwdomein.nl] is verlopen of geeft een foutmelding. Kunnen jullie een geldig certificaat plaatsen dat zowel jouwdomein.nl als www.jouwdomein.nl dekt, automatisch verlengen aanzetten en alle bezoekers van http naar https doorsturen? Graag hoor ik wanneer het geregeld is.&quot;</p></div>
        <p>Dit is een van de meest gestelde vragen bij hun helpdesk, dus ze weten precies wat ze moeten doen.</p>

        <h2 id="gratis">Is een gratis SSL-certificaat veilig genoeg?</h2>
        <p>Ja. Een gratis certificaat van Let&apos;s Encrypt versleutelt precies even sterk als een betaald certificaat. Betaalde certificaten geven soms extra controle op de identiteit van je bedrijf of een verzekering, maar browsers tonen dat verschil al jaren niet meer. Voor bijna elke kleine ondernemer of particulier is gratis prima.</p>
        <p>Wel één belangrijk punt: <strong>automatisch verlengen moet aanstaan</strong>. Certificaten van Let&apos;s Encrypt zijn nu standaard 90 dagen geldig. Volgens <a href="https://letsencrypt.org/2025/12/02/from-90-to-45.html" rel="noopener">Let&apos;s Encrypt</a> worden dat standaard 64 dagen vanaf 10 februari 2027, en 45 dagen vanaf 16 februari 2028. Wie zijn certificaat nog met de hand vernieuwt, moet dat dus steeds vaker doen, en vergeet het vroeg of laat. Let&apos;s Encrypt noemt automatisch vernieuwen daarom <a href="https://letsencrypt.org/docs/cert-lifetimes/" rel="noopener">absoluut noodzakelijk</a>. Bij de meeste hostingpartijen gaat dat vanzelf; vraag het na als je het niet zeker weet.</p>

        <h2 id="hsts">Wat is HSTS en moet ik het instellen?</h2>
        <p>HSTS is een instructie die je website aan de browser geeft: &quot;kom hier voortaan alleen nog via https binnen&quot;. De browser onthoudt dat, en weigert daarna een onbeveiligde verbinding. Dat beschermt bezoekers tegen een aanvaller die probeert ze naar de onbeveiligde versie te lokken, bijvoorbeeld op openbare wifi.</p>
        <p>Het is één regel die je webbouwer of hostingpartij toevoegt: <code>Strict-Transport-Security: max-age=31536000</code>. Zet het pas aan als je hele site goed via https werkt, want de browser onthoudt het een jaar. Voeg <code>includeSubDomains</code> alleen toe als ook al je subdomeinen (zoals mail.jouwdomein.nl of shop.jouwdomein.nl) via https werken. Het <a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a>, een bekende open community voor webbeveiliging, raadt uiteindelijk twee jaar met subdomeinen aan; begin gerust voorzichtig en bouw op.</p>
        <p>HSTS is één van de beveiligingsinstellingen uit <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>

        <h2 id="oude-versleuteling">Wat is oude versleuteling (TLS 1.0 en 1.1)?</h2>
        <p>Versleuteling werkt met versies, net als software. TLS 1.0 en 1.1 zijn zo oud dat ze bekende zwaktes hebben. De internationale standaardenorganisatie IETF heeft ze in maart 2021 officieel afgeschreven in <a href="https://datatracker.ietf.org/doc/html/rfc8996" rel="noopener">RFC 8996</a>: software mag ze niet meer gebruiken. Moderne browsers doen dat ook niet meer.</p>
        <p>Waarom het er dan toch toe doet: staat je server ze nog toe, dan kan een aanvaller in sommige gevallen proberen een verbinding naar die zwakke versie te dwingen. Bovendien is het een teken dat de serverinstellingen al lang niet zijn nagekeken. In de <Scan /> van Hackwijzer kun je daarom met oude versleuteling niet hoger dan een C halen. De oplossing is simpel: vraag je hostingpartij om alleen TLS 1.2 en 1.3 toe te staan.</p>
        <p>Met een CAA-record leg je bovendien vast wie er certificaten voor jouw domein mag uitgeven; zie <Link href="/artikelen/dnssec-en-caa-uitleg">DNSSEC en CAA in gewone taal</Link>. Wil je weten waar we nog meer op letten? Op de pagina <Link href="/scanner">hoe we scannen</Link> staat de volledige lijst.</p>
      </>
    ),
  },
  {
    slug: 'meest-voorkomende-website-lekken',
    onderwerp: 'lekken',
    titel: 'De 5 meest voorkomende zwakke plekken in websites',
    seotitel: 'De 5 meest voorkomende website-lekken',
    kort: 'De 5 meest voorkomende zwakke plekken',
    omschrijving: 'Verouderde plugins, ontbrekende security headers en meer: de vijf zwakke plekken die het vaakst misgaan, met per punt wat je doet. In gewone taal.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> de meeste websites worden niet gehackt door slimme trucs, maar door vijf bekende zwakke plekken: verouderde software, zwakke wachtwoorden, een slotje dat niet goed staat, ontbrekende beveiligingsinstellingen en software die te veel over zichzelf vertelt. Bijna allemaal zijn ze snel op te lossen, vaak zonder kosten.</p>

        <p>Je bent niet de enige als hier iets van op jouw site speelt. Toen het CBS in 2020 de websites van zo&apos;n 12.000 Nederlandse bedrijven liet testen op moderne beveiligingsstandaarden, scoorden die <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/veiligheid-van-websites-van-bedrijven-2020/4-conclusies" rel="noopener">gemiddeld ongeveer 60 procent</a>. Hieronder lees je per zwakke plek waarom die ertoe doet en wat je nu kunt doen. Onderaan staat een bericht dat je zo naar je webbouwer kunt sturen.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#verouderd">Waarom zijn verouderde plugins zo&apos;n groot risico?</a></li>
            <li><a href="#wordpress-controleren">Hoe controleer je je WordPress-site op kwetsbaarheden?</a></li>
            <li><a href="#wachtwoorden">Waarom zijn zwakke wachtwoorden nog steeds een probleem?</a></li>
            <li><a href="#slotje">Wat als het slotje niet goed staat?</a></li>
            <li><a href="#headers">Wat zijn security headers, simpel uitgelegd?</a></li>
            <li><a href="#csp">Wat is een Content Security Policy?</a></li>
            <li><a href="#software-zichtbaar">Hoe zien hackers welke software mijn website gebruikt?</a></li>
            <li><a href="#zonder-kennis">Website beveiligen zonder technische kennis</a></li>
          </ol>
        </nav>

        <h2 id="verouderd">1. Waarom zijn verouderde plugins zo&apos;n groot risico?</h2>
        <p><strong>Wat is het?</strong> Software zoals WordPress, plugins, thema&apos;s en PHP (de programmeertaal waarin veel sites draaien) krijgt regelmatig updates. Een deel daarvan dicht een beveiligingslek.</p>
        <p><strong>Waarom is dit belangrijk?</strong> Zodra een update uitkomt, wordt het lek openbaar. Hackers laten daarna programma&apos;s het hele internet afzoeken naar sites die die update nog niet hebben. Jij hoeft dus geen doelwit te zijn: je bent gewoon één van de vele sites die toevallig nog openstaat. Dat gaat snel. Beveiligingsbedrijf Patchstack telde in <a href="https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/" rel="noopener">zijn rapport over 2025</a> 11.334 nieuwe lekken rond WordPress, 42 procent meer dan een jaar eerder. 91 procent zat in plugins, 9 procent in thema&apos;s en maar 6 in WordPress zelf. Ongeveer de helft van de ernstige lekken werd binnen 24 uur al misbruikt.</p>
        <p><strong>Wat kun je nu doen?</strong></p>
        <ul>
          <li>Zet automatische updates aan voor je CMS (het systeem waarmee je de site beheert), plugins en thema&apos;s.</li>
          <li>Verwijder plugins en thema&apos;s die je niet gebruikt. Uitzetten is niet genoeg: de bestanden staan dan nog op de server.</li>
          <li>Vervang plugins die al lang geen update meer krijgen.</li>
          <li>Vraag je hostingpartij welke PHP-versie je site draait. PHP 8.1 en ouder krijgen geen beveiligingsupdates meer, en vanaf 1 januari 2027 geldt dat ook voor PHP 8.2. Vraag dus om PHP 8.3 of nieuwer.</li>
        </ul>

        <h2 id="wordpress-controleren">Hoe controleer je je WordPress-site op kwetsbaarheden?</h2>
        <p>Je hoeft geen programmeur te zijn om een eerste check te doen:</p>
        <ol>
          <li><strong>Kijk in je dashboard</strong> bij &quot;Updates&quot;. Staat daar iets open, dan is dat je eerste klus.</li>
          <li><strong>Loop je lijst met plugins na.</strong> Gebruik je ze allemaal? Wanneer kregen ze hun laatste update? In de WordPress-pluginbibliotheek staat dat bij elke plugin.</li>
          <li><strong>Kijk wie er beheerder is.</strong> Oude accounts van een vorige webbouwer of stagiair kun je beter verwijderen.</li>
          <li><strong>Doe een <Scan /></strong> van Hackwijzer. Die ziet van buitenaf of je WordPress- en PHP-versie verouderd zijn en of er instellingen ontbreken. Een verouderde versie houdt je cijfer op maximaal een D, omdat dit de meest gebruikte ingang is.</li>
        </ol>
        <p>Waarom de gratis scan niet alles ziet: welke plugins je precies gebruikt, en of die bekende lekken hebben, vereist een diepere controle. Die zit in de volledige check van Hackwijzer, die binnenkort start en alleen draait nadat je hebt laten zien dat de site van jou is. Alle stappen om je WordPress-site dicht te zetten, staan in <Link href="/artikelen/wordpress-website-beveiligen">WordPress-website beveiligen in 10 stappen</Link>. Vermoed je dat er al iets mis is? Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="wachtwoorden">2. Waarom zijn zwakke wachtwoorden nog steeds een probleem?</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Wachtwoorden uit datalekken bij andere sites worden massaal uitgeprobeerd op inlogpagina&apos;s. Gebruik je hetzelfde wachtwoord voor je webshop als voor een oud forumaccount, dan is dat een open deur. Ook een wachtwoord als &quot;Welkom2026&quot; is binnen korte tijd geraden.</p>
        <p><strong>Wat kun je nu doen?</strong> Gebruik een wachtwoordmanager, een uniek wachtwoord per account en zet tweestapsverificatie aan (naast je wachtwoord een code op je telefoon) voor je CMS, je hostingaccount en je domeinregistratie. Op <a href="https://haveibeenpwned.com/" rel="noopener">haveibeenpwned.com</a> kun je controleren of je mailadres in een bekend datalek zit.</p>

        <h2 id="slotje">3. Wat als het slotje niet goed staat?</h2>
        <p><strong>Waarom is dit belangrijk?</strong> Zonder goed certificaat kan wat bezoekers invullen worden meegelezen, en zet de browser &quot;Niet veilig&quot; bij je site. Ook een site die nog oude versleuteling (TLS 1.0 of 1.1) toestaat, laat een achterdeur open.</p>
        <p><strong>Wat kun je nu doen?</strong> Zorg voor een geldig certificaat met automatisch verlengen, stuur alle bezoekers door naar https en zet oude versleuteling uit. Lees meer in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje in gewone taal</Link>.</p>

        <h2 id="headers">4. Wat zijn security headers, simpel uitgelegd?</h2>
        <p><strong>Wat is het?</strong> Security headers zijn korte instructies die je server bij elke pagina onzichtbaar meestuurt naar de browser van je bezoeker. Ze zeggen bijvoorbeeld: &quot;laat deze site niet verstopt in een andere site laden&quot; of &quot;voer alleen scripts uit van deze plekken&quot;.</p>
        <p><strong>Waarom is dit belangrijk?</strong> Ze kosten niets en maken veelvoorkomende aanvallen via de browser een stuk lastiger, zoals een nepknop over je site heen leggen of kwaadaardige code laten meelopen. Toch staan ze op veel kleine sites niet aan, omdat ze niet standaard meekomen.</p>
        <p>Dit zijn de belangrijkste, met de waarde die het <a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a> (een open community voor webbeveiliging) aanraadt:</p>
        <table>
          <thead><tr><th>Instelling</th><th>Wat het doet, in gewone taal</th><th>Gangbare waarde</th></tr></thead>
          <tbody>
            <tr><td>Strict-Transport-Security</td><td>De browser komt alleen nog beveiligd binnen.</td><td><code>max-age=31536000</code> (begin hiermee)</td></tr>
            <tr><td>Content-Security-Policy</td><td>Een lijst van plekken waar je site scripts en plaatjes vandaan mag halen. Code van elders wordt geblokkeerd.</td><td>Maatwerk per site, zie hieronder</td></tr>
            <tr><td>X-Frame-Options</td><td>Je site kan niet onzichtbaar in een andere site worden geladen.</td><td><code>DENY</code> of <code>SAMEORIGIN</code></td></tr>
            <tr><td>X-Content-Type-Options</td><td>De browser gaat niet raden wat voor bestand iets is.</td><td><code>nosniff</code></td></tr>
            <tr><td>Referrer-Policy</td><td>Er lekt geen volledig adres mee als een bezoeker doorklikt naar een andere site.</td><td><code>strict-origin-when-cross-origin</code></td></tr>
            <tr><td>Permissions-Policy</td><td>Zet functies uit die je site niet nodig heeft, zoals camera en locatie.</td><td><code>camera=(), microphone=(), geolocation=()</code></td></tr>
          </tbody>
        </table>
        <p>Zie je ergens nog het advies om <code>X-XSS-Protection</code> aan te zetten? Dat is achterhaald: OWASP raadt aan die header niet te gebruiken, of expliciet uit te zetten.</p>
        <p><strong>Wat kun je nu doen?</strong> Security headers testen kan met een <Scan />: je ziet per header of hij aanstaat en wat hij doet. Stuur het rapport naar je webbouwer. Voor de meeste headers is het één regel in de serverinstellingen of een instelling in een beveiligingsplugin. Hoe je ze aanzet in Apache, Nginx, WordPress of Cloudflare, lees je in <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link>.</p>

        <h2 id="csp">Wat is een Content Security Policy?</h2>
        <p>De Content Security Policy (CSP) is de krachtigste, maar ook de lastigste header. Je geeft er een lijst mee van plekken waar je site scripts, lettertypes en plaatjes vandaan mag halen, bijvoorbeeld je eigen domein en je betaalprovider. Probeert iemand stiekem code van een andere plek te laden, bijvoorbeeld via een gehackte plugin, dan weigert de browser die.</p>
        <p>Waarom het maatwerk is: elke site laadt andere dingen, zoals een chatwidget, statistieken of een kaart. Staat de lijst te streng, dan werkt een deel van je site niet meer. Laat je webbouwer de CSP daarom eerst in &quot;alleen melden&quot;-stand zetten (<code>Content-Security-Policy-Report-Only</code>), kijken wat er geblokkeerd zou worden en hem daarna pas echt aanzetten. Met de regel <code>frame-ancestors &apos;none&apos;</code> in de CSP regel je meteen hetzelfde als X-Frame-Options; OWASP raadt dat aan waar het kan.</p>

        <h2 id="software-zichtbaar">5. Hoe zien hackers welke software mijn website gebruikt?</h2>
        <p><strong>Wat is het?</strong> Veel servers sturen standaard mee welke software en welke versie ze gebruiken, bijvoorbeeld in de regels <code>Server: Apache/2.4.41</code> of <code>X-Powered-By: PHP/7.4</code>. Ook in de broncode van een pagina staat vaak de WordPress-versie. Zo zien hackers welke software je site gebruikt: ze hoeven het alleen maar te lezen.</p>
        <p><strong>Waarom is dit belangrijk?</strong> Een zichtbaar versienummer is als een bordje op je voordeur met het merk en bouwjaar van je slot. Wie weet welk slot verouderd is, weet ook welke sleutel past.</p>
        <p><strong>Wat kun je nu doen?</strong> Laat je hostingpartij of webbouwer de versienummers verbergen. OWASP adviseert de <code>X-Powered-By</code>-regels te verwijderen en de <code>Server</code>-regel weg te halen of nietszeggend te maken. Belangrijker nog: zorg dat de software up-to-date is. Dan maakt het minder uit wat er zichtbaar is.</p>

        <h2 id="zonder-kennis">Website beveiligen zonder technische kennis</h2>
        <p>Je hoeft dit niet allemaal zelf te kunnen. Wel helpt het als je weet wat je moet vragen. Doe een <Scan />, kijk welke punten rood of oranje zijn, en stuur de link naar je webbouwer of hostingpartij met dit bericht:</p>
        <div className="notice"><p>&quot;Ik heb [jouwdomein.nl] laten scannen op beveiliging (link naar het rapport hieronder). Kun je de punten uit het rapport oplossen? Ik wil in elk geval dat CMS, plugins, thema&apos;s en PHP up-to-date zijn en automatisch bijwerken, dat ongebruikte plugins weg zijn, dat de security headers aanstaan en dat de server geen versienummers meer laat zien. Laat je me vooraf weten hoeveel tijd dat kost?&quot;</p></div>
        <p>Waarom zo&apos;n concreet bericht werkt: je webbouwer hoeft niet eerst uit te zoeken wat je bedoelt, dus het gaat sneller en goedkoper. Daarna scan je opnieuw om te zien of je cijfer omhoog is gegaan. Een scan kijkt alleen naar de buitenkant; met <Link href="/artikelen/hoe-veilig-is-mijn-website">vijf vragen aan je webbouwer</Link> check je ook de binnenkant. Wil je weten wat professionele hulp of een pentest kost? Lees <Link href="/artikelen/kosten-website-beveiligen-mkb">wat het kost om je website te beveiligen</Link>.</p>
      </>
    ),
  },
  {
    slug: 'kosten-website-beveiligen-mkb',
    onderwerp: 'kosten',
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
          <li><strong>Je site laten scannen.</strong> Met de <Scan /> van Hackwijzer zie je in een minuut hoe je site er van buiten voor staat, met per punt uitleg in gewone taal. Hoe je zo&apos;n uitslag leest en wat je eerst aanpakt, staat in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe je test of je website veilig is</Link>. <a href="https://internet.nl/" rel="noopener">Internet.nl</a>, een initiatief van de internetgemeenschap en de Nederlandse overheid, test of je site en mail moderne standaarden gebruiken.</li>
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
            <tr><td>SPF en DMARC voor je maildomein (instellingen waarmee ontvangers controleren of een mail echt van jou komt)</td><td>Ze maken het moeilijker om nepmail uit jouw naam te sturen (<Link href="/artikelen/spf-dkim-dmarc-uitleg">uitleg</Link>)</td><td>Hostingpartij of mailprovider</td></tr>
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
        <p>Begin met de <Scan />. Die is gratis, je hebt geen account nodig en je krijgt binnen een minuut een cijfer van A tot F met uitleg per punt die je zo naar je webbouwer kunt sturen. Binnenkort komt daar een volledige check bij van € 39 eenmalig, die ook achter de voordeur kijkt, zoals bekende lekken in je plugins (uitbreidingen van je website) en bestanden die per ongeluk openstaan. Die check is er nog niet, maar na je gratis scan kun je je alvast aanmelden. Dat kan ook voor maandelijkse bewaking (€ 9 per maand) of hulp bij het oplossen (vanaf € 149). Vragen? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
  {
    slug: 'wordpress-website-beveiligen',
    onderwerp: 'wordpress',
    titel: 'WordPress-website beveiligen: 10 stappen in gewone taal',
    seotitel: 'WordPress-website beveiligen in 10 stappen',
    kort: 'WordPress beveiligen',
    omschrijving: 'Zo beveilig je je WordPress-website: updates, plugins, wachtwoorden, back-ups en meer. Tien stappen in gewone taal, met een bericht voor je webbouwer.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> een WordPress-site beveilig je vooral met onderhoud: alles automatisch laten bijwerken, plugins die je niet gebruikt verwijderen, sterke wachtwoorden met tweestapsverificatie, regelmatig een back-up op een andere plek en een paar instellingen die je webbouwer in een uur regelt. Dure beveiligingssoftware is meestal niet het eerste wat je nodig hebt.</p>

        <p>WordPress zelf is goed beveiligd. De meeste problemen ontstaan in wat eromheen zit: plugins, thema&apos;s, oude PHP-versies en wachtwoorden. Hieronder staan tien stappen, van belangrijk naar handig. Bij elke stap lees je wat het is, waarom het ertoe doet en wat je doet. Onderaan staat een bericht dat je zo naar je webbouwer kunt sturen.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#waarom">Waarom worden WordPress-sites zo vaak aangevallen?</a></li>
            <li><a href="#updates">Hoe zet je automatische updates aan?</a></li>
            <li><a href="#plugins">Welke plugins moet je weghalen?</a></li>
            <li><a href="#inloggen">Hoe beveilig je het inloggen?</a></li>
            <li><a href="#backups">Hoe maak je een goede back-up?</a></li>
            <li><a href="#instellingen">Welke instellingen regelt je webbouwer?</a></li>
            <li><a href="#beveiligingsplugin">Heb je een beveiligingsplugin nodig?</a></li>
            <li><a href="#controleren">Hoe controleer je of het gelukt is?</a></li>
          </ol>
        </nav>

        <h2 id="waarom">Waarom worden WordPress-sites zo vaak aangevallen?</h2>
        <p>Omdat er zoveel van zijn, en omdat ze op elkaar lijken. Vindt iemand een lek in een populaire plugin, dan kan een programma in korte tijd duizenden sites met die plugin opzoeken. Jij hoeft dus geen doelwit te zijn: je site wordt automatisch gevonden.</p>
        <p>Hoe groot dat is, laat beveiligingsbedrijf Patchstack zien. In <a href="https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/" rel="noopener">zijn rapport over 2025</a> telde het 11.334 nieuwe lekken rond WordPress. 91 procent zat in plugins, 9 procent in thema&apos;s, en maar 6 lekken in WordPress zelf. Ongeveer de helft van de ernstige lekken werd binnen 24 uur misbruikt. Snel bijwerken is daarom de belangrijkste stap van allemaal.</p>

        <h2 id="updates">Hoe zet je automatische updates aan?</h2>
        <p><strong>1. WordPress zelf.</strong> Kleine beveiligingsupdates gaan standaard vanzelf. Kijk in je dashboard bij &quot;Updates&quot; of ook grote updates automatisch mogen. De <a href="https://developer.wordpress.org/advanced-administration/security/hardening/" rel="noopener">officiële beveiligingshandleiding van WordPress</a> zegt het duidelijk: oudere versies krijgen geen beveiligingsupdates, dus houd je site op de nieuwste versie.</p>
        <p><strong>2. Plugins en thema&apos;s.</strong> Ga naar &quot;Plugins&quot; en klik bij elke plugin op &quot;Automatische updates inschakelen&quot;. Doe hetzelfde bij &quot;Weergave&quot; &gt; &quot;Thema&apos;s&quot;.</p>
        <p><strong>3. PHP.</strong> PHP is de programmeertaal waarin WordPress draait. Die update je niet in WordPress, maar bij je hostingpartij. PHP 8.1 en ouder krijgen geen beveiligingsupdates meer, en vanaf 1 januari 2027 geldt dat ook voor PHP 8.2. Kies dus PHP 8.3 of nieuwer. Bij de meeste hostingpartijen is dat een keuzelijst in het klantpaneel.</p>
        <p>Bang dat een update je site breekt? Dat kan, maar het is zeldzaam, en met een goede back-up (stap 5) zet je het zo terug. Een site die niet bijwerkt, loopt een veel groter risico.</p>

        <h2 id="plugins">Welke plugins moet je weghalen?</h2>
        <p><strong>4. Opruimen.</strong> Elke plugin is extra code waar een lek in kan zitten. Loop je lijst na en verwijder:</p>
        <ul>
          <li>plugins die uitstaan. Uitzetten is niet genoeg: de bestanden staan dan nog op je server.</li>
          <li>plugins die je niet meer gebruikt, bijvoorbeeld van een oude actie of een vorige webbouwer.</li>
          <li>plugins die al lang geen update meer krijgen. In de WordPress-bibliotheek staat bij elke plugin wanneer hij voor het laatst is bijgewerkt.</li>
          <li>thema&apos;s die je niet gebruikt. Houd één standaardthema over als reserve.</li>
        </ul>
        <p>Installeer nieuwe plugins en thema&apos;s alleen uit de WordPress-bibliotheek of van bekende bedrijven, zoals de officiële handleiding adviseert. Gebruik nooit &quot;gratis&quot; versies van betaalde plugins van andere sites: daar zit vaak kwaadaardige code in.</p>

        <h2 id="inloggen">Hoe beveilig je het inloggen?</h2>
        <p><strong>5. Sterke wachtwoorden en tweestapsverificatie.</strong> Gebruik voor elke beheerder een uniek, lang wachtwoord uit een wachtwoordmanager, en zet tweestapsverificatie aan: naast je wachtwoord vul je dan een code van je telefoon in. Daarvoor heb je een plugin nodig; er zijn betrouwbare gratis varianten. Gebruik geen gebruikersnaam als &quot;admin&quot;.</p>
        <p><strong>6. Beheerders nalopen.</strong> Ga naar &quot;Gebruikers&quot; en kijk wie de rol &quot;Beheerder&quot; heeft. Oud-medewerkers, een vorige webbouwer of een stagiair? Verwijder ze, of geef ze een lichtere rol. Iemand die alleen blogs schrijft, heeft genoeg aan &quot;Auteur&quot; of &quot;Redacteur&quot;.</p>
        <p>Waarom dit belangrijk is: wachtwoorden uit datalekken bij andere sites worden massaal uitgeprobeerd op inlogpagina&apos;s van WordPress. Met tweestapsverificatie is een gestolen wachtwoord alleen niet genoeg.</p>

        <h2 id="backups">Hoe maak je een goede back-up?</h2>
        <p><strong>7. Back-ups op een andere plek.</strong> Een goede back-up bevat zowel je bestanden als je database (daar staan je pagina&apos;s en bestellingen in). Belangrijk is waar hij staat: een back-up op dezelfde server als je site kan bij een hack ook besmet raken of verdwijnen. Kies dus een back-up bij je hostingpartij die los van je site wordt bewaard, of een plugin die naar externe opslag kopieert.</p>
        <p>Test af en toe of terugzetten werkt. Een back-up die je niet kunt terugzetten, is geen back-up. Gaat het toch mis? Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is en wat je meteen doet</Link>.</p>

        <h2 id="instellingen">Welke instellingen regelt je webbouwer?</h2>
        <p>Deze punten vragen toegang tot de server. Laat ze regelen door je webbouwer of hostingpartij:</p>
        <ul>
          <li><strong>8. Bestanden bewerken in het dashboard uitzetten.</strong> Met de regel <code>define( &apos;DISALLOW_FILE_EDIT&apos;, true );</code> in wp-config.php kan niemand meer via het dashboard code aanpassen. Volgens de officiële handleiding houdt dat niet alles tegen, maar het maakt misbruik van een overgenomen account een stuk lastiger.</li>
          <li><strong>9. Bestandsrechten en wp-config.php.</strong> Alleen de mappen waar WordPress echt in moet schrijven, zoals /wp-content/, horen schrijfbaar te zijn. Het bestand wp-config.php, met je databasewachtwoord, moet extra goed zijn afgeschermd.</li>
          <li><strong>10. Beveiligingsinstellingen en https.</strong> Een geldig certificaat, alle bezoekers naar https en de belangrijkste security headers aan. Hoe dat werkt, lees je in <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link> en <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje</Link>. Laat ook het WordPress-versienummer verbergen, zodat niet iedereen kan aflezen welke versie je draait.</li>
        </ul>

        <h2 id="beveiligingsplugin">Heb je een beveiligingsplugin nodig?</h2>
        <p>Een beveiligingsplugin kan helpen, bijvoorbeeld met tweestapsverificatie, het blokkeren van te veel inlogpogingen of een melding als er bestanden veranderen. Maar het is geen vervanging voor de stappen hierboven. Een site met verouderde plugins blijft kwetsbaar, ook met een beveiligingsplugin erop. Kies er hooguit één, uit de officiële bibliotheek, en houd ook die bijgewerkt. Twee beveiligingsplugins naast elkaar zitten elkaar vaak in de weg.</p>

        <h2 id="controleren">Hoe controleer je of het gelukt is?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die ziet van buitenaf of je WordPress- en PHP-versie verouderd zijn, of het slotje goed staat en welke beveiligingsinstellingen ontbreken. Verouderde software houdt je cijfer op maximaal een D, omdat het de meest gebruikte ingang is. Welke plugins je precies gebruikt en of daar bekende lekken in zitten, valt onder de volledige check, die binnenkort start en alleen draait nadat je hebt laten zien dat de site van jou is.</p>
        <p>Laat je het liever doen? Stuur dan dit bericht naar je webbouwer:</p>
        <div className="notice"><p>&quot;Kun je de beveiliging van mijn WordPress-site [jouwdomein.nl] nalopen? Ik wil graag: automatische updates voor WordPress, plugins en thema&apos;s; ongebruikte plugins en thema&apos;s verwijderd; PHP 8.3 of nieuwer; tweestapsverificatie voor alle beheerders en oude accounts weg; dagelijkse back-ups buiten de server; DISALLOW_FILE_EDIT aan; en de punten uit het Hackwijzer-rapport opgelost. Laat je me vooraf weten hoeveel tijd dat kost?&quot;</p></div>
        <p>Meer over de zwakke plekken die het vaakst misgaan, lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken in websites</Link>. Wat professionele hulp kost, staat in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</p>
      </>
    ),
  },
  {
    slug: 'spf-dkim-dmarc-uitleg',
    onderwerp: 'mail',
    titel: 'SPF, DKIM en DMARC: zo voorkom je nepmail uit jouw naam',
    seotitel: 'SPF, DKIM en DMARC uitgelegd',
    kort: 'SPF, DKIM en DMARC',
    omschrijving: 'Wat zijn SPF, DKIM en DMARC, waarom heb je ze nodig en hoe stel je ze in? Uitleg in gewone taal, met voorbeelden en een bericht voor je mailprovider.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> SPF, DKIM en DMARC zijn drie instellingen in de DNS van je domeinnaam. Samen laten ze andere mailservers controleren of een mail met jouw afzender echt van jou komt. Zonder deze instellingen kan iedereen makkelijk nepmail uit jouw naam sturen, bijvoorbeeld een valse factuur aan je klanten. En je eigen mail belandt vaker in de spam.</p>

        <p>Een mail versturen met een ander adres als afzender is verrassend makkelijk. Het is alsof je een brief stuurt met een willekeurig adres op de achterkant. SPF, DKIM en DMARC zijn de manier om dat te controleren. In dit artikel lees je wat elk van de drie doet, waarom het ertoe doet en hoe je het instelt, ook als je zelf geen techneut bent.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#waarom">Waarom heb je SPF, DKIM en DMARC nodig?</a></li>
            <li><a href="#spf">Wat is SPF?</a></li>
            <li><a href="#dkim">Wat is DKIM?</a></li>
            <li><a href="#dmarc">Wat is DMARC?</a></li>
            <li><a href="#instellen">Hoe stel je DMARC stap voor stap in?</a></li>
            <li><a href="#niet-mailen">Wat als je vanaf je domein helemaal niet mailt?</a></li>
            <li><a href="#controleren">Hoe controleer je of het goed staat?</a></li>
          </ol>
        </nav>

        <h2 id="waarom">Waarom heb je SPF, DKIM en DMARC nodig?</h2>
        <p>Om twee redenen:</p>
        <ul>
          <li><strong>Nepmail tegenhouden.</strong> Oplichters sturen graag mail die van een echt bedrijf lijkt te komen, met een betaalverzoek of een link naar een nepsite. Met de juiste instellingen kunnen mailservers zulke mail herkennen en weigeren. Dat beschermt je klanten, en je naam.</li>
          <li><strong>Je eigen mail komt beter aan.</strong> Grote mailproviders kijken steeds strenger. Google eist sinds 1 februari 2024 dat <a href="https://support.google.com/mail/answer/81126?hl=en" rel="noopener">iedereen die naar Gmail mailt</a> in elk geval SPF of DKIM heeft. Wie meer dan 5.000 mails per dag stuurt, moet SPF, DKIM én DMARC hebben.</li>
        </ul>
        <p>Veel Nederlandse bedrijven zijn al op weg, maar niet klaar. Bij een meting in januari 2025 had volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/4-resultaten-e-mailscans" rel="noopener">CBS</a> 89,5 procent van de bedrijven met een website een SPF-record en 81,7 procent DKIM. DMARC had 58 procent, en maar 17,2 procent had een DMARC-beleid dat streng genoeg was om nepmail echt tegen te houden.</p>

        <h2 id="spf">Wat is SPF?</h2>
        <p><strong>Wat het is:</strong> SPF (Sender Policy Framework) is een lijst van mailservers die namens jouw domein mogen mailen. Je zet hem als TXT-record in de DNS van je domein. Een voorbeeld:</p>
        <p><code>v=spf1 include:_spf.jouwmailprovider.nl -all</code></p>
        <p>In gewone taal: &quot;mail van mijn domein komt alleen van de servers van mijn mailprovider; al het andere is niet van mij&quot;.</p>
        <p><strong>Waar je op let:</strong></p>
        <ul>
          <li>Je mag maar <strong>één</strong> SPF-record hebben. Gebruik je meerdere diensten (je mailprovider, een nieuwsbriefdienst, je webshop), dan komen die allemaal in hetzelfde record.</li>
          <li>Het einde telt: <code>-all</code> betekent &quot;weigeren&quot;, <code>~all</code> betekent &quot;verdacht, maar doorlaten&quot;. Met <code>~all</code> heeft DMARC het laatste woord, en dat is ook prima.</li>
          <li>Je mailprovider geeft je de juiste tekst. Verzin hem niet zelf.</li>
        </ul>

        <h2 id="dkim">Wat is DKIM?</h2>
        <p><strong>Wat het is:</strong> DKIM (DomainKeys Identified Mail) zet een digitale handtekening op elke mail die je verstuurt. De ontvanger haalt de bijbehorende sleutel op uit jouw DNS en controleert of de handtekening klopt. Zo ziet hij dat de mail echt van jouw domein komt en onderweg niet is veranderd.</p>
        <p><strong>Wat je doet:</strong> DKIM zet je aan bij je mailprovider. Die geeft je een of meer records om in je DNS te zetten (meestal een TXT- of CNAME-record met een naam als <code>selector._domainkey.jouwdomein.nl</code>). Bij veel providers is het een knop &quot;DKIM inschakelen&quot; plus een record kopiëren en plakken. Doe het ook voor diensten die namens jou mailen, zoals je nieuwsbriefdienst.</p>

        <h2 id="dmarc">Wat is DMARC?</h2>
        <p><strong>Wat het is:</strong> DMARC verbindt SPF en DKIM met het adres dat je klant ziet als afzender. En het vertelt ontvangers wat ze moeten doen als een mail niet door de controle komt. Je zet het als TXT-record op <code>_dmarc.jouwdomein.nl</code>, bijvoorbeeld:</p>
        <p><code>v=DMARC1; p=quarantine; rua=mailto:dmarc@jouwdomein.nl</code></p>
        <p>Het belangrijkste deel is <code>p=</code>, het beleid:</p>
        <table>
          <thead><tr><th>Beleid</th><th>Wat er met nepmail gebeurt</th></tr></thead>
          <tbody>
            <tr><td><code>p=none</code></td><td>Niets. Je krijgt alleen rapporten. Goed om mee te beginnen, maar het beschermt nog niet.</td></tr>
            <tr><td><code>p=quarantine</code></td><td>Nepmail gaat naar de spammap.</td></tr>
            <tr><td><code>p=reject</code></td><td>Nepmail wordt geweigerd en komt nergens aan.</td></tr>
          </tbody>
        </table>
        <p>Met <code>rua=</code> geef je een adres op waar mailproviders rapporten naartoe sturen. Daarin zie je wie er allemaal namens jouw domein mailt. Die rapporten zijn technisch, maar er zijn gratis diensten die ze leesbaar maken.</p>

        <h2 id="instellen">Hoe stel je DMARC stap voor stap in?</h2>
        <p>Begin rustig, zodat je eigen mail niet per ongeluk wordt tegengehouden. Ook <a href="https://knowledge.workspace.google.com/admin/security/set-up-dmarc?hl=nl" rel="noopener">Google raadt aan</a> te beginnen met <code>p=none</code> en het beleid in de loop van de tijd strenger te maken:</p>
        <ol>
          <li><strong>Zorg eerst dat SPF en DKIM kloppen</strong> voor alles wat namens jou mailt: je gewone mail, je nieuwsbrief, je webshop, je boekhoudpakket dat facturen verstuurt.</li>
          <li><strong>Zet DMARC op <code>p=none</code></strong> met een <code>rua</code>-adres, en kijk een paar weken mee in de rapporten.</li>
          <li><strong>Ontbreekt er een dienst?</strong> Voeg die toe aan SPF of zet DKIM aan bij die dienst.</li>
          <li><strong>Ga naar <code>p=quarantine</code></strong> als alle eigen mail goed door de controle komt.</li>
          <li><strong>Ga daarna naar <code>p=reject</code></strong>. Dan is nepmail uit jouw naam zo goed als kansloos.</li>
        </ol>
        <p>Laat je het liever regelen? Stuur dan dit bericht naar je mailprovider of hostingpartij:</p>
        <div className="notice"><p>&quot;Kunnen jullie voor mijn domein [jouwdomein.nl] SPF, DKIM en DMARC goed instellen? Ik wil dat al mijn mail (ook via [nieuwsbriefdienst / webshop / boekhoudpakket]) door de controle komt, en dat DMARC na een paar weken met p=none naar p=quarantine en daarna p=reject gaat. Willen jullie de DMARC-rapporten naar [adres] laten sturen?&quot;</p></div>

        <h2 id="niet-mailen">Wat als je vanaf je domein helemaal niet mailt?</h2>
        <p>Ook dan zijn deze instellingen nuttig, juist omdat niemand er mail vanaf hoort te sturen. Met deze twee records zeg je dat in één keer:</p>
        <ul>
          <li>SPF: <code>v=spf1 -all</code> (&quot;geen enkele server mag namens dit domein mailen&quot;)</li>
          <li>DMARC op <code>_dmarc.jouwdomein.nl</code>: <code>v=DMARC1; p=reject</code></li>
        </ul>
        <p>Dat geldt ook voor extra domeinnamen die je alleen hebt vastgelegd, zoals de .com-versie van je naam. Zo kan niemand die gebruiken om je klanten te misleiden.</p>

        <h2 id="controleren">Hoe controleer je of het goed staat?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die controleert of je domein een SPF-record en een DMARC-record heeft, en of DMARC nepmail ook echt tegenhoudt of alleen meldt. De volledige check, die binnenkort start, kijkt ook naar DKIM. Wil je je mailinstellingen nog grondiger laten testen? <a href="https://internet.nl/" rel="noopener">Internet.nl</a> heeft een gratis mailtest, een initiatief van de internetgemeenschap en de Nederlandse overheid.</p>
        <p>Je domein kan nog op een andere manier worden beschermd: met DNSSEC en een CAA-record. Lees daarover in <Link href="/artikelen/dnssec-en-caa-uitleg">DNSSEC en CAA in gewone taal</Link>. Wat je doet als er al nepmail uit jouw naam rondgaat of je site is gehackt, lees je in <Link href="/artikelen/website-gehackt-controleren">website gehackt: zo controleer je het</Link>.</p>
      </>
    ),
  },
  {
    slug: 'security-headers-uitleg',
    onderwerp: 'instellingen',
    titel: 'Security headers instellen: uitleg en voorbeelden',
    seotitel: 'Security headers instellen en testen',
    kort: 'Security headers instellen',
    omschrijving: 'Wat zijn security headers, welke heb je nodig en hoe zet je ze aan in Apache, Nginx, WordPress of Cloudflare? Met voorbeelden die je zo kunt kopiëren.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> security headers zijn korte instructies die je server bij elke pagina meestuurt naar de browser van je bezoeker, zoals &quot;laad deze site niet in een andere site&quot;. Ze kosten niets en maken veelvoorkomende aanvallen lastiger. De meeste zet je met één regel per header aan in je serverinstellingen, een plugin of bij Cloudflare. Alleen de Content Security Policy vraagt maatwerk.</p>

        <p>Op de meeste kleine websites staan security headers niet aan, gewoon omdat ze niet standaard meekomen. Bij een meting in januari 2025 had volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/3-resultaten-websitescans" rel="noopener">CBS</a> bijvoorbeeld maar 13,7 procent van de kleine bedrijven (2 tot 10 werkzame personen) de header X-Frame-Options goed staan. In dit artikel lees je per header wat hij doet, en hoe je hem aanzet.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#wat">Wat zijn security headers precies?</a></li>
            <li><a href="#welke">Welke security headers heb je nodig?</a></li>
            <li><a href="#csp">Hoe stel je een Content Security Policy in?</a></li>
            <li><a href="#cookies">Wat zijn Secure, HttpOnly en SameSite bij cookies?</a></li>
            <li><a href="#aanzetten">Hoe zet je security headers aan?</a></li>
            <li><a href="#niet-doen">Welke headers kun je beter niet gebruiken?</a></li>
            <li><a href="#testen">Hoe test je je security headers?</a></li>
          </ol>
        </nav>

        <h2 id="wat">Wat zijn security headers precies?</h2>
        <p>Elke keer dat iemand een pagina van je site opent, stuurt je server eerst een stukje onzichtbare informatie mee: de headers. Daarin staat bijvoorbeeld wat voor bestand er komt. Security headers zijn extra regels daarin, met instructies voor de browser over veiligheid.</p>
        <p>Waarom dat werkt: de browser van je bezoeker is de plek waar veel aanvallen gebeuren. Denk aan een nepsite die jouw site onzichtbaar laadt en je bezoeker op een verborgen knop laat klikken, of kwaadaardige code die via een gehackte plugin meeloopt. Met de juiste headers weigert de browser zulke dingen, ook als er ergens anders iets misgaat.</p>

        <h2 id="welke">Welke security headers heb je nodig?</h2>
        <p>Dit zijn de belangrijkste, met de waarde die het <a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a> aanraadt, een open community voor webbeveiliging. De meeste kun je zo overnemen:</p>
        <table>
          <thead><tr><th>Header</th><th>Wat het doet</th><th>Waarde om mee te beginnen</th></tr></thead>
          <tbody>
            <tr><td>Strict-Transport-Security (HSTS)</td><td>De browser komt alleen nog via https binnen.</td><td><code>max-age=31536000</code></td></tr>
            <tr><td>X-Content-Type-Options</td><td>De browser gaat niet raden wat voor bestand iets is, zodat een plaatje geen script kan worden.</td><td><code>nosniff</code></td></tr>
            <tr><td>X-Frame-Options</td><td>Je site kan niet in een andere site worden geladen (tegen &quot;clickjacking&quot;).</td><td><code>DENY</code>, of <code>SAMEORIGIN</code> als je je eigen pagina&apos;s in elkaar laadt</td></tr>
            <tr><td>Referrer-Policy</td><td>Bij een klik naar een andere site gaat alleen je domeinnaam mee, niet het hele adres.</td><td><code>strict-origin-when-cross-origin</code></td></tr>
            <tr><td>Permissions-Policy</td><td>Zet browserfuncties uit die je site niet gebruikt, zoals camera, microfoon en locatie.</td><td><code>camera=(), microphone=(), geolocation=()</code></td></tr>
            <tr><td>Content-Security-Policy (CSP)</td><td>Een lijst van plekken waar je site scripts, plaatjes en lettertypes vandaan mag halen.</td><td>Maatwerk, zie hieronder</td></tr>
          </tbody>
        </table>
        <p>Zet HSTS pas aan als je hele site goed via https werkt, want de browser onthoudt het een jaar. Meer daarover in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje</Link>.</p>

        <h2 id="csp">Hoe stel je een Content Security Policy in?</h2>
        <p>De CSP is de krachtigste header, maar ook de enige waar je even voor moet gaan zitten. Je geeft een lijst van toegestane bronnen. Een eenvoudig begin:</p>
        <p><code>default-src &apos;self&apos;; img-src &apos;self&apos; data:; frame-ancestors &apos;none&apos;</code></p>
        <p>In gewone taal: &quot;laad alles alleen van mijn eigen domein, plaatjes mogen ook ingebakken zijn, en niemand mag mijn site in een frame laden&quot;. Dat laatste deel doet hetzelfde als X-Frame-Options; OWASP raadt aan het via de CSP te regelen waar dat kan.</p>
        <p>Waarom maatwerk nodig is: bijna elke site laadt ook dingen van elders, zoals statistieken, een chatwidget, een kaart, lettertypes of een betaalknop. Staat die bron niet in de lijst, dan werkt dat onderdeel niet meer. Daarom gaat het in drie stappen:</p>
        <ol>
          <li>Zet de regel eerst als <code>Content-Security-Policy-Report-Only</code>. Dan blokkeert de browser niets, maar meldt hij wel wat hij zou blokkeren (te zien in de ontwikkelaarstools van je browser).</li>
          <li>Voeg de bronnen die je echt gebruikt toe aan de lijst.</li>
          <li>Werkt alles? Zet dan dezelfde regel als <code>Content-Security-Policy</code>.</li>
        </ol>
        <p>Lukt een volledige CSP nog niet, bijvoorbeeld door een ingewikkeld thema? Begin dan met alleen <code>frame-ancestors &apos;self&apos;</code>. Dat is een kleine stap die niets breekt.</p>

        <h2 id="cookies">Wat zijn Secure, HttpOnly en SameSite bij cookies?</h2>
        <p>Cookies worden ook via headers gezet, en hebben hun eigen veiligheidsvlaggen. Bij een inlogcookie zijn die belangrijk: wie dat cookie steelt, is ingelogd als jij.</p>
        <ul>
          <li><strong>Secure:</strong> het cookie gaat alleen mee over https.</li>
          <li><strong>HttpOnly:</strong> scripts op de pagina kunnen het cookie niet lezen. Zo kan kwaadaardige code het niet stelen.</li>
          <li><strong>SameSite=Lax:</strong> het cookie gaat niet mee bij verzoeken die vanaf een andere site worden gestart.</li>
        </ul>
        <p>Bij WordPress en de meeste webwinkelsoftware regelt je webbouwer dit in de instellingen of de serverconfiguratie.</p>

        <h2 id="aanzetten">Hoe zet je security headers aan?</h2>
        <p>Dat hangt af van waar je site draait. Kies wat bij jou past, of stuur deze paragraaf naar je webbouwer.</p>
        <p><strong>Apache (vaak bij gedeelde hosting, via het bestand .htaccess):</strong></p>
        <pre><code>{`Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"`}</code></pre>
        <p><strong>Nginx:</strong></p>
        <pre><code>{`add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;`}</code></pre>
        <p><strong>WordPress zonder servertoegang:</strong> er zijn plugins waarmee je headers instelt. Kies er een uit de officiële bibliotheek die goed wordt bijgehouden. Meer over WordPress in <Link href="/artikelen/wordpress-website-beveiligen">WordPress-website beveiligen in 10 stappen</Link>.</p>
        <p><strong>Cloudflare:</strong> staat je domein bij Cloudflare, dan kun je headers toevoegen met een regel bij &quot;Rules&quot; voor het aanpassen van response headers. Dat werkt voor elke site erachter, welke software die ook gebruikt.</p>
        <p>Geen idee waar je site draait? Stuur dan dit bericht naar je webbouwer of hostingpartij:</p>
        <div className="notice"><p>&quot;Kun je op [jouwdomein.nl] deze security headers aanzetten: X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, Referrer-Policy: strict-origin-when-cross-origin, Permissions-Policy: camera=(), microphone=(), geolocation=(), en Strict-Transport-Security: max-age=31536000 als de hele site via https werkt? En kun je een Content-Security-Policy opstellen, eerst in Report-Only-stand? Laat je me vooraf weten hoeveel tijd dat kost?&quot;</p></div>

        <h2 id="niet-doen">Welke headers kun je beter niet gebruiken?</h2>
        <p>Op oudere lijstjes zie je soms <code>X-XSS-Protection</code>. Die is achterhaald: OWASP raadt aan hem niet te gebruiken, of expliciet uit te zetten. Moderne browsers doen er niets meer mee, en oude browsers konden er zelfs nieuwe problemen door krijgen.</p>
        <p>Haal daarnaast headers weg die te veel vertellen. OWASP adviseert <code>X-Powered-By</code> te verwijderen en de <code>Server</code>-header weg te halen of nietszeggend te maken. Daarin staat vaak precies welke software en versie je gebruikt, en daarmee kan een aanvaller gericht zoeken. Meer daarover in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>

        <h2 id="testen">Hoe test je je security headers?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die laat per header zien of hij aanstaat, wat hij doet en wat je kunt doen, en controleert ook je cookies. Ontbrekende headers kosten in ons cijfer samen hooguit 12 punten: belangrijk, maar alleen daardoor zak je niet voor een onvoldoende. Na een aanpassing scan je gewoon opnieuw om te zien of het gelukt is. Op de pagina <Link href="/scanner">hoe we scannen</Link> zie je precies wat we controleren.</p>
      </>
    ),
  },
  {
    slug: 'dnssec-en-caa-uitleg',
    onderwerp: 'instellingen',
    titel: 'DNSSEC en CAA: je domeinnaam beveiligen in gewone taal',
    seotitel: 'DNSSEC en CAA in gewone taal',
    kort: 'DNSSEC en CAA',
    omschrijving: 'Wat zijn DNSSEC en een CAA-record, waarom beschermen ze je domeinnaam en hoe zet je ze aan? Uitleg in gewone taal, met een bericht voor je domeinprovider.',
    bijgewerkt: '21 december 2026',
    iso: '2026-12-21',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <p className="short"><strong>Kort antwoord:</strong> DNSSEC zorgt dat bezoekers die jouw domeinnaam intypen niet ongemerkt naar een vals adres kunnen worden gestuurd. Een CAA-record legt vast welke partijen een certificaat (het slotje) voor jouw domein mogen uitgeven. Allebei zijn ze gratis. DNSSEC is bij de meeste Nederlandse domeinproviders één knop, en een CAA-record is één regel in je DNS.</p>

        <p>Je website kan nog zo goed beveiligd zijn: als iemand de weg ernaartoe kan omleiden, helpt dat weinig. DNSSEC en CAA beschermen die weg. Ze zijn minder bekend dan het slotje, maar ook minder werk dan je denkt. In dit artikel lees je wat ze doen, waarom ze ertoe doen en hoe je ze aanzet. Onderaan staat ook security.txt, een klein bestand dat goedwillende onderzoekers helpt.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#dns">Wat is DNS, en waarom moet dat beveiligd worden?</a></li>
            <li><a href="#dnssec">Wat doet DNSSEC?</a></li>
            <li><a href="#dnssec-aanzetten">Hoe zet je DNSSEC aan?</a></li>
            <li><a href="#caa">Wat is een CAA-record?</a></li>
            <li><a href="#caa-instellen">Hoe stel je een CAA-record in?</a></li>
            <li><a href="#securitytxt">Wat is security.txt?</a></li>
            <li><a href="#controleren">Hoe controleer je of het goed staat?</a></li>
          </ol>
        </nav>

        <h2 id="dns">Wat is DNS, en waarom moet dat beveiligd worden?</h2>
        <p>DNS is het telefoonboek van het internet. Als iemand jouwdomein.nl intypt, zoekt zijn computer in de DNS op bij welk serveradres die naam hoort. Pas daarna wordt je site geladen. Ook voor e-mail wordt in de DNS opgezocht waar de mail naartoe moet.</p>
        <p>Het probleem: het gewone DNS is ooit bedacht zonder controle op echtheid. Een aanvaller die een vals antwoord weet in te schuiven, kan bezoekers naar een nagemaakte site sturen, terwijl in de adresbalk gewoon jouw domeinnaam staat. Dat heet DNS-spoofing. Het gebeurt niet dagelijks, maar als het gebeurt, merk je het als bezoeker bijna niet.</p>

        <h2 id="dnssec">Wat doet DNSSEC?</h2>
        <p>DNSSEC zet een digitale handtekening op de gegevens in je DNS. Een computer die jouw domein opzoekt, kan dan controleren of het antwoord echt van jouw domein komt en onderweg niet is veranderd. Is de handtekening niet in orde, dan wordt het antwoord geweigerd.</p>
        <p>Volgens <a href="https://www.sidn.nl/en/modern-internet-standards/dnssec" rel="noopener">SIDN</a>, de organisatie achter .nl, beschermt DNSSEC tegen DNS-spoofing. Het controleert alleen of DNS-gegevens echt zijn: het versleutelt niets, en het beveiligt niet de computer van je bezoeker.</p>
        <p>Nederland doet het internationaal goed. Eind 2022 had volgens SIDN bijna 60 procent van alle .nl-domeinen DNSSEC. Bij de websites van kleine bedrijven (2 tot 10 werkzame personen) slaagde in januari 2025 volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/3-resultaten-websitescans" rel="noopener">CBS</a> 54,6 procent voor de DNSSEC-test. Bijna de helft dus nog niet.</p>

        <h2 id="dnssec-aanzetten">Hoe zet je DNSSEC aan?</h2>
        <p>Dat hangt af van wie je DNS beheert. Meestal is dat de partij waar je je domeinnaam hebt geregistreerd, of je hostingpartij.</p>
        <ul>
          <li><strong>Beheert je domeinprovider je DNS?</strong> Dan zet die DNSSEC aan en regelt de rest met SIDN. Bij veel Nederlandse providers is het een knop in het klantpaneel, soms staat het al standaard aan.</li>
          <li><strong>Staat je DNS ergens anders, bijvoorbeeld bij Cloudflare?</strong> Dan zijn het twee stappen: DNSSEC aanzetten waar je DNS staat, en de gegevens die je daar krijgt invoeren bij de partij waar je domeinnaam is geregistreerd. Doe die twee stappen kort na elkaar, en schakel nooit tussendoor van DNS-partij zonder DNSSEC eerst uit te zetten. Anders kan je site een tijd onbereikbaar zijn.</li>
        </ul>
        <p>Weet je het niet zeker? Stuur dan dit bericht naar je domeinprovider:</p>
        <div className="notice"><p>&quot;Staat DNSSEC aan voor mijn domein [jouwdomein.nl]? Zo niet, kunnen jullie het aanzetten? En kunnen jullie een CAA-record toevoegen voor de partij die mijn certificaat uitgeeft ([bijvoorbeeld letsencrypt.org])? Laat je me weten als ik zelf iets moet doen?&quot;</p></div>

        <h2 id="caa">Wat is een CAA-record?</h2>
        <p>Een certificaat zorgt voor het slotje en de versleuteling van je site. Er zijn tientallen erkende partijen die certificaten mogen uitgeven. Zonder CAA-record mag volgens <a href="https://letsencrypt.org/docs/caa/" rel="noopener">Let&apos;s Encrypt</a> elk van die partijen een certificaat voor jouw domein uitgeven, zolang de aanvrager kan aantonen dat hij het domein beheert. Een fout bij één van die partijen kan dus elk domein raken.</p>
        <p>Met een CAA-record zeg je: &quot;alleen deze partij mag certificaten voor mijn domein uitgeven&quot;. Erkende partijen moeten dat controleren voordat ze een certificaat uitgeven; dat is vastgelegd in de internetstandaard <a href="https://datatracker.ietf.org/doc/html/rfc8659.html" rel="noopener">RFC 8659</a>. Het is geen ijzeren slot, maar het maakt misbruik een stuk lastiger.</p>

        <h2 id="caa-instellen">Hoe stel je een CAA-record in?</h2>
        <ol>
          <li><strong>Zoek uit wie je certificaat uitgeeft.</strong> Klik op het slotje in je browser en kijk bij &quot;Certificaat&quot; naar de uitgever. Bij veel hostingpartijen is dat Let&apos;s Encrypt.</li>
          <li><strong>Voeg het record toe in je DNS.</strong> Voor Let&apos;s Encrypt is dat: <code>jouwdomein.nl CAA 0 issue &quot;letsencrypt.org&quot;</code>. Gebruik je meerdere partijen, bijvoorbeeld omdat je DNS bij Cloudflare staat en die zelf certificaten regelt, dan zet je voor elke partij een regel.</li>
          <li><strong>Controleer daarna of je certificaat nog vernieuwt.</strong> Vergeet je een partij die je wel gebruikt, dan kan die geen nieuw certificaat meer uitgeven en verloopt je slotje. Vraag bij twijfel je hostingpartij welke regels nodig zijn.</li>
        </ol>
        <p>Meer over certificaten en hoe vaak ze vernieuwd moeten worden, lees je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje</Link>.</p>

        <h2 id="securitytxt">Wat is security.txt?</h2>
        <p>Stel dat iemand een probleem op je site ontdekt en je wil waarschuwen. Bij wie moet die persoon zijn? Een security.txt-bestand geeft daar antwoord op. Het is een klein tekstbestand op <code>/.well-known/security.txt</code> met een contactadres voor beveiligingsmeldingen en een datum tot wanneer de gegevens kloppen. Op <a href="https://securitytxt.org/" rel="noopener">securitytxt.org</a> maak je er gratis een.</p>
        <p>Waarom het nuttig is: goedwillende onderzoekers melden problemen liever dan dat ze ze laten liggen, maar haken af als ze geen contact kunnen vinden. Het bestand kost je vijf minuten.</p>

        <h2 id="controleren">Hoe controleer je of het goed staat?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die controleert of DNSSEC aanstaat, of er een CAA-record is en of je een security.txt hebt, naast het slotje, de beveiligingsinstellingen en je mail. Bij elk punt staat wat je kunt doen. Mailinstellingen zoals SPF en DMARC horen er ook bij: lees daarover in <Link href="/artikelen/spf-dkim-dmarc-uitleg">SPF, DKIM en DMARC uitgelegd</Link>. Wil je weten welke zwakke plekken het vaakst misgaan? Lees dan <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>
      </>
    ),
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
