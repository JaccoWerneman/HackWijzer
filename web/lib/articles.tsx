import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ThemaNaam } from './themas';
import { Opening, KortAntwoord, Kaartjes, Stappen, Vergelijk, Bericht, Uitslag, ScanHalverwege, CijferVerdeling, Balken } from '@/components/artikel';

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
  /** Verplicht thema: bepaalt label, kleuren en illustratie (zie lib/themas.tsx). */
  thema: ThemaNaam;
  /** Slugs voor "Lees ook", het best passende eerst. Leeg: artikelen met hetzelfde thema, dan de nieuwste. */
  leesOok?: string[];
  inhoud: () => ReactNode;
};

const Scan = () => <Link href="/">gratis scan</Link>;

export const ARTICLES: Article[] = [
  {
    slug: 'ai-hackers-website',
    thema: 'gehackt',
    leesOok: ['wordpress-website-beveiligen', 'website-gehackt-controleren', 'hoe-veilig-is-mijn-website'],
    titel: 'AI-hackers zoals Artex: loopt jouw website ook gevaar?',
    seotitel: 'Artex en AI-hackers: loopt jouw website gevaar?',
    kort: 'AI-hackers en jouw site',
    omschrijving: 'Banken krijgen aanvallen met AI-tools zoals Artex. Wat betekent dat voor jouw website? Vijf dingen die je nu regelt, met een bericht voor je webbouwer.',
    bijgewerkt: '31 december 2026',
    iso: '2026-12-31',
    gepubliceerd: '2026-12-31',
    inhoud: () => (
      <>
        <Opening>Op het nieuws gaat het over hackers die met AI bij banken aankloppen. Jij hebt een webshop, een ledensite of een website met een contactformulier. Moet je nu iets doen?</Opening>
        <KortAntwoord stappen={[
          <><strong>Werk</strong> je website en alle uitbreidingen bij.</>,
          <><strong>Beveilig</strong> het inloggen met twee stappen en een grens op het aantal pogingen.</>,
          <><strong>Zet uit</strong> wat je niet gebruikt, zoals oude testpagina&apos;s en accounts.</>,
        ]}>
          <p>Ja, loop je website even na. AI-hackers kunnen ook buiten de banken aankloppen: het Nationaal Cyber Security Centrum (NCSC) <a href="https://www.ncsc.nl/nieuws/cyberdreiging-voor-nederlandse-financiele-sector" rel="noopener">verwacht</a> dat zulke grote, automatische aanvallen op korte termijn ook andere soorten bedrijven en organisaties kunnen treffen. Paniek is niet nodig.</p>
        </KortAntwoord>

        <h2 id="artex">Wat is Artex?</h2>
        <p>Artex is software die AI gebruikt om zelf websites en computersystemen op zwakke plekken te onderzoeken. Het is gemaakt om met toestemming te testen, maar criminelen gebruiken het ook, meldt <a href="https://nos.nl/l/2646015" rel="noopener">de NOS</a> (31 december 2026).</p>
        <p>Vergelijk het met iemand die niet één deur probeert, maar een hele ploeg de straat in stuurt. Volgens een beveiligingsexpert bij de NOS kan de software wel honderd digitale helpers tegelijk aan het werk zetten.</p>
        <p>De maker haalde Artex in oktober 2026 offline, maar volgens de NOS gaan er nog talloze kopieën rond.</p>

        <h2 id="banken">Wat gebeurt er bij de banken?</h2>
        <p>Het NCSC schreef op 30 december 2026 dat de aanvallen vooral verkennend zijn: de aanvallers kijken waar het zwak is. In veel gevallen lukt het niet, mede doordat banken hun basisbeveiliging goed op orde hebben.</p>
        <Kaartjes items={[
          { icoon: 'persoon', titel: 'Nepaccounts aanmaken', tekst: <p>Software meldt zich aan als nieuwe klant en probeert verplichte controles over te slaan.</p> },
          { icoon: 'slot', titel: 'Wachtwoorden proberen', tekst: <p>Bijvoorbeeld een paar veelgebruikte wachtwoorden op heel veel accounts. Dat heet password spraying. Ook gewoon heel vaak raden komt voor.</p> },
        ]} />

        <h2 id="gevaar">Loopt mijn website ook gevaar?</h2>
        <p>Dat kan niemand op afstand zeggen. Het nieuws gaat over banken, niet over de bakker op de hoek. Kijk vooral of jouw site een van deze dingen heeft:</p>
        <Kaartjes items={[
          { icoon: 'code', titel: 'Een inlog', tekst: <p>Ook alleen voor jezelf, zoals bij WordPress. Iemand die je wachtwoord raadt, kan je site overnemen.</p> },
          { icoon: 'persoon', titel: 'Accounts voor klanten of leden', tekst: <p>Nepaanmeldingen vervuilen je lijst, en een geraden wachtwoord geeft toegang tot gegevens van een echt mens.</p> },
          { icoon: 'update', titel: 'Plugins of oude onderdelen', tekst: <p>Een plugin is een uitbreiding, bijvoorbeeld voor een formulier. Zit er een bekend lek in, dan is dat een open raam.</p> },
          { icoon: 'mail', titel: 'Alleen informatie en een formulier', tekst: <p>Er valt minder te halen. Wel kan een gehackte site je bezoekers naar oplichting sturen. Houd hem dus ook bij.</p> },
        ]} />

        <h2 id="doen">Wat kun je nu doen?</h2>
        <Stappen items={[
          { titel: 'Werk alles bij', tekst: <><p>Het programma waarmee je site is gemaakt (zoals WordPress), de uitbreidingen (plugins) en de vormgeving (het thema). Zet automatische updates aan waar dat kan. Volgens een beveiligingsexpert bij de NOS komen updates tegenwoordig vaak later dan het misbruik. Wacht er dus niet mee.</p></> },
          { titel: 'Zet tweestapsverificatie aan', tekst: <p>Inloggen met een extra code op je telefoon. Een geraden wachtwoord is dan niet genoeg. Gebruik daarnaast voor elk account een ander wachtwoord.</p> },
          { titel: 'Laat het aantal pogingen begrenzen', tekst: <p>Na een paar mislukte keren moet de deur even dicht. Het NCSC raadt dit aan voor inloggen, aanmelden en wachtwoord wijzigen. Denk ook aan &apos;wachtwoord vergeten&apos;.</p> },
          { titel: 'Houd nepaanmeldingen tegen', tekst: <p>Kunnen bezoekers zelf een account maken? Het NCSC raadt dan een CAPTCHA aan: een controle of er echt een mens achter zit. Heb je geen accounts nodig, zet aanmelden uit.</p> },
          { titel: 'Ruim op', tekst: <p>Verwijder accounts van oud-medewerkers, plugins die je niet gebruikt en testpagina&apos;s. Wat er niet is, kan niemand misbruiken. Zorg ook voor een recente reservekopie (back-up).</p> },
        ]} />

        <ScanHalverwege>Benieuwd wat er aan de buitenkant van jouw site te zien is?</ScanHalverwege>

        <h2 id="merken">Hoe merk ik dat iemand het probeert?</h2>
        <p>Het NCSC raadt aan om in de logboeken te kijken. Dat zijn de lijsten waarin je website bijhoudt wie wat deed. Weet je niet waar die staan? Vraag het je webbouwer of hostingbedrijf. Let op deze signalen:</p>
        <ul>
          <li>ineens veel nieuwe accounts, vooral met vreemde of tijdelijke e-mailadressen;</li>
          <li>veel mislukte inlogpogingen achter elkaar;</li>
          <li>meldingen over een nieuw wachtwoord die niemand heeft aangevraagd.</li>
        </ul>
        <p>Zie je een onbekende beheerder, vreemde pagina&apos;s of doorsturingen? Volg dan de stappen in <Link href="/artikelen/website-gehackt-controleren">controleren of je website gehackt is</Link>.</p>

        <h2 id="bericht">Wat vraag ik aan mijn webbouwer?</h2>
        <p>Regel je dit niet zelf, stuur dan dit bericht:</p>
        <Bericht onderwerp="Is onze website voorbereid op automatische aanvallen?">
          <p>Hoi,</p>
          <p>Het NCSC waarschuwt voor grootschalige, automatische aanvallen met AI. Kun je dit voor onze website nakijken en laten weten wat er al geregeld is?</p>
          <p>- Is alles bijgewerkt, en wie houdt dat bij?</p>
          <p>- Staat tweestapsverificatie aan voor alle beheerders?</p>
          <p>- Zit er een grens op inloggen, aanmelden, wachtwoord vergeten en wachtwoord wijzigen?</p>
          <p>- Is er een CAPTCHA bij aanmelden, of kan aanmelden uit?</p>
          <p>- Staat er nog iets op de site dat alleen voor het testen was, of oude plugins of accounts?</p>
          <p>- Wanneer is voor het laatst geprobeerd of we de back-up (reservekopie) echt kunnen terugzetten?</p>
          <p>Dank je wel.</p>
        </Bericht>

        <h2 id="scan">Ziet een scan of AI-hackers bij mij binnen kunnen?</h2>
        <p>Nee, dat kan een scan van buitenaf niet zien. De <Scan /> van Hackwijzer kijkt van buitenaf naar je homepage en openbare gegevens. Je inlog, je wachtwoorden en het aantal toegestane pogingen ziet hij niet. Stel daarvoor de vragen hierboven aan je webbouwer.</p>
        <p>De scan laat wel zien wat er aan de buitenkant beter kan. Hoe je ook de binnenkant naloopt, lees je in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe veilig is mijn website</Link>. Heb je WordPress, begin dan bij <Link href="/artikelen/wordpress-website-beveiligen">je WordPress-website beveiligen</Link>.</p>
        <div className="notice"><p><strong>Goed om te weten:</strong> dit nieuws is nog in beweging. De stand hierboven is die van 31 december 2026.</p></div>
      </>
    ),
  },
  {
    slug: 'mail-komt-in-spam-terecht',
    thema: 'mail',
    leesOok: ['spf-dkim-dmarc-uitleg', 'website-gehackt-controleren', 'wordpress-website-beveiligen'],
    titel: 'Mail komt in spam terecht? Zo vind je de oorzaak',
    seotitel: 'Mail komt in spam terecht: dit doe je',
    kort: 'Mail komt in spam',
    omschrijving: 'Komen je offertes en facturen in de spam? Controleer SPF, DKIM en DMARC, test een mail en vind de oorzaak. Met een bericht voor je mailprovider.',
    bijgewerkt: '29 december 2026',
    iso: '2026-12-29',
    gepubliceerd: '2026-12-29',
    inhoud: () => (
      <>
        <Opening>Je stuurt op maandag een offerte. Vrijdag bel je toch maar even. &quot;Niets ontvangen&quot;, zegt de klant. Even later: &quot;O, hij zat in de spam.&quot;</Opening>
        <KortAntwoord stappen={[
          <><strong>Controleer</strong> of je domein SPF, DKIM en DMARC goed heeft staan.</>,
          <><strong>Test</strong> een echte mail vanaf elke plek waar je mee verstuurt.</>,
          <><strong>Vraag</strong> je mailprovider om te herstellen wat de test laat zien.</>,
        ]}>
          <p>Als je mail in de spam terechtkomt, kan de ontvanger vaak niet goed controleren of hij echt van jou komt. Soms ligt het ook aan de mailserver, de inhoud of klachten van ontvangers.</p>
        </KortAntwoord>
        <p>Dit artikel is voor wie mail <em>verstuurt</em> vanaf een eigen domeinnaam, zoals info@jouwbedrijf.nl. Mis je zelf een mail van iemand anders? Ga dan naar <a href="#ontvanger">wat de ontvanger kan doen</a>.</p>

        <h2 id="waarom">Waarom komt mijn mail in de spam?</h2>
        <p>Een mailprogramma is als een portier. Die kijkt wie er aanklopt, of dat klopt, en wat anderen eerder over die persoon zeiden. Dit zijn de gewone oorzaken:</p>
        <Kaartjes items={[
          { icoon: 'schild', titel: 'Geen bewijs van afzender', tekst: <p>SPF, DKIM of DMARC ontbreekt of staat fout. Dit zijn drie instellingen die laten zien dat een mail van jou komt.</p> },
          { icoon: 'server', titel: 'De mailserver', tekst: <p>Deel je een server met anderen, dan telt hun gedrag mee. Volgens <a href="https://support.google.com/mail/answer/81126?hl=en" rel="noopener">Google</a> raakt dat de goede naam van iedereen op die server. Vraag je provider of de server op een zwarte lijst staat.</p> },
          { icoon: 'waarschuwing', titel: 'Klachten', tekst: <p>Ontvangers klikken op &quot;spam&quot;. Doen er te veel dat, dan wordt je volgende mail strenger bekeken. Mail daarom alleen mensen die erop wachten.</p> },
          { icoon: 'code', titel: 'Een andere verzender', tekst: <p>Je website, boekhoudpakket of nieuwsbrief mailt namens jou, maar staat niet in je instellingen. Zet op een rij wat namens jou mailt en geef dat aan je provider.</p> },
        ]} />

        <h2 id="eisen">Wat eisen Gmail, Outlook en Yahoo?</h2>
        <p>Ook een kleine afzender moet aan regels voldoen. <a href="https://support.google.com/mail/answer/81126?hl=en" rel="noopener">Google</a> vraagt van iedereen die naar Gmail mailt onder meer:</p>
        <ul>
          <li>SPF of DKIM.</li>
          <li>Een versleutelde verbinding (TLS) bij het versturen.</li>
          <li>Een mailserver waarvan het internetadres bij een naam hoort. Dat regelt je provider.</li>
          <li>Weinig spamklachten: altijd onder 0,3 procent.</li>
        </ul>
        <p>Wie niet voldoet, loopt volgens Google kans dat mail als spam wordt gemarkeerd of wordt geweigerd. Voor grote verzenders is Google sinds november 2025 <a href="https://support.google.com/a/answer/14229414" rel="noopener">nog strenger</a>.</p>
        <p><a href="https://senders.yahooinc.com/best-practices/" rel="noopener">Yahoo</a> vraagt ook minimaal SPF of DKIM. Verstuur je op één dag 5.000 of meer mails naar Gmail- of Outlook-adressen? Dan willen Google en <a href="https://support.microsoft.com/en-us/outlook/fix-ndr-error-550-5-7-515-in-outlook-com" rel="noopener">Outlook.com</a> alle drie de instellingen. Voor kleinere afzenders is dat net zo goed verstandig.</p>

        <h2 id="testen">Hoe test je waarom een mail in de spam komt?</h2>
        <p>Test niet alleen je gewone mail. Stuur ook een testfactuur uit je boekhoudpakket en vul je eigen contactformulier in.</p>
        <Stappen items={[
          { titel: 'Kijk naar je domein', tekst: <p>Doe de <Scan /> van Hackwijzer. Die kijkt of je domein SPF en DMARC heeft.</p> },
          { titel: 'Test een echte mail', tekst: <p>Op <a href="https://www.mail-tester.com/" rel="noopener">mail-tester.com</a> krijg je een tijdelijk adres. Mail daarheen en je ziet een cijfer met uitleg. Gratis kan dat <a href="https://mail-tester.com/faq" rel="noopener">3 keer per 24 uur</a>. Je ziet daar ook of DKIM klopt: een digitale handtekening onder je mail. De gratis scan kijkt daar niet naar. Een hoog cijfer is geen garantie.</p> },
          { titel: 'Bekijk de instellingen uitgebreid', tekst: <p>De <a href="https://internet.nl/test-mail/" rel="noopener">mailtest van Internet.nl</a> controleert onder meer SPF, DMARC en versleuteling. Hij geeft geen spamscore en kan je DKIM-sleutel niet zelf nalopen.</p> },
          { titel: 'Controleer de zwarte lijst', tekst: <p>Een zwarte lijst is een lijst van verdachte afzenders, waar mailprogramma&apos;s op kunnen letten. Spamhaus houdt zulke lijsten bij. Met hun <a href="https://www.spamhaus.org/resource-hub/ip-and-domain-reputation-checker/spamhaus-reputation-checker-troubleshoot-your-listing/" rel="noopener">reputatiecontrole</a> zie je of je domein of mailserver erop staat en waarom. Sta je erop? Stuur de reden door naar je provider.</p> },
        ]} />
        <p>Iets rood of fout? Stuur een schermafdruk mee met het bericht hieronder. Alles goed en toch spam? Kijk dan naar <a href="#inhoud">de inhoud van je mail</a>.</p>
        <p>Verstuur je veel mail naar Gmail-adressen? Dan kun je ook <a href="https://support.google.com/mail/answer/9981691" rel="noopener">Google Postmaster Tools</a> gebruiken. Daar zie je onder meer je spamklachten. Bij weinig mail blijven de grafieken vaak leeg.</p>
        <ScanHalverwege>Zie in een minuut of SPF en DMARC bij jouw domein goed staan.</ScanHalverwege>

        <h2 id="website">Waarom komt mail van mijn contactformulier in spam?</h2>
        <p>Neem de bakker met een bestelformulier op een WordPress-site. WordPress verstuurt standaard via <a href="https://developer.wordpress.org/advanced-administration/server/mail/" rel="noopener">de mailfunctie van de webserver</a>. Dat is vaak een andere computer dan die van je gewone mail. Zonder juiste instellingen kan zo&apos;n bericht in de spam belanden.</p>
        <p><strong>Wat je doet:</strong> laat je webbouwer het formulier via je echte mailprovider versturen. De techniek daarvoor heet SMTP. Zet als afzender een adres van je eigen domein, niet dat van de invuller. Anders lijkt het alsof je site zich voor iemand anders uitgeeft. Het adres van de invuller zet je bij &apos;Antwoord aan&apos;.</p>

        <h2 id="herstellen">Wat stuur je naar je webbouwer of mailprovider?</h2>
        <p>Je hoeft dit niet zelf in te stellen. Kopieer dit bericht en vul in wat tussen haken staat:</p>
        <Bericht onderwerp="Mijn mail komt in de spam">
          <p>Hoi,</p>
          <p>Mail van [jouwdomein.nl] komt bij klanten in de spam, onder meer bij [Gmail / Outlook / anders]. Ik verstuur via [mailprogramma, boekhoudpakket, website, nieuwsbrief].</p>
          <p>Willen jullie controleren of SPF, DKIM en DMARC voor al deze verzenders kloppen, of de mailserver op een zwarte lijst staat en of het omgekeerde DNS-record goed is (de koppeling van het serveradres terug naar een naam)?</p>
        </Bericht>
        <p>Wil je eerst begrijpen wat die drie instellingen doen? Lees <Link href="/artikelen/spf-dkim-dmarc-uitleg">SPF, DKIM en DMARC in gewone taal</Link>.</p>

        <h2 id="inhoud">Kan het ook aan de mail zelf liggen?</h2>
        <p>Ja. Stel dat de sportclub elke maand 300 leden mailt. Dan helpt dit:</p>
        <ul>
          <li>Mail alleen mensen die de mail verwachten.</li>
          <li>Zet in een nieuwsbrief een duidelijke afmeldlink. Grote verzenders zijn dat bij Gmail en Yahoo verplicht.</li>
          <li>Gebruik geen misleidend onderwerp, zoals &quot;Re:&quot; op een eerste bericht.</li>
          <li>Stuur nieuwsbrieven via een nieuwsbriefdienst, niet als lange BCC uit je mailbox.</li>
        </ul>
        <div className="notice"><p><strong>Goed om te weten:</strong> krijgen klanten ineens mail uit jouw naam die jij niet stuurde? Verander het wachtwoord van je mailbox, zet inloggen in twee stappen aan en bel je provider. Soms is er niets gehackt en zet iemand alleen jouw adres als afzender. Vraag je provider dan om DMARC goed in te stellen. Kijk ook of je <Link href="/artikelen/website-gehackt-controleren">website gehackt</Link> is.</p></div>

        <h2 id="ontvanger">Wat kan de ontvanger doen?</h2>
        <p>Vraag je klant om de mail uit de spammap te halen. Dat helpt bij die ene ontvanger, maar herstelt je instellingen niet.</p>
        <Kaartjes items={[
          { icoon: 'mail', titel: 'In Gmail', tekst: <p>Open de map Spam, vink de mail aan en kies <a href="https://support.google.com/mail/answer/1366858?hl=nl" rel="noopener">Geen spam</a>. Zet de afzender bij je contacten.</p> },
          { icoon: 'mail', titel: 'In Outlook', tekst: <p>Open de map met ongewenste mail en kies <a href="https://support.microsoft.com/nl-nl/office/e-mail-gaat-per-ongeluk-naar-de-map-ongewenste-e-mail-f409b58c-2617-47e2-8a97-cab612d98eff" rel="noopener">Geen ongewenste e-mail</a>. Voeg de afzender toe aan veilige afzenders.</p> },
        ]} />
        <p>Dit is handig als noodoplossing, terwijl jij de oorzaak aanpakt.</p>
      </>
    ),
  },
  {
    slug: 'wordpress-gehackt',
    thema: 'wordpress',
    leesOok: ['website-gehackt-controleren', 'wordpress-website-beveiligen', 'meest-voorkomende-website-lekken'],
    titel: 'WordPress gehackt? Zo krijg je je site stap voor stap schoon',
    seotitel: 'WordPress gehackt? Zo krijg je je site schoon',
    kort: 'WordPress gehackt: opschonen',
    omschrijving: 'WordPress gehackt? Lees in welke volgorde je opschoont, wat je zelf kunt doen en wat je hostingpartij doet. Met een bericht dat je zo kunt versturen.',
    bijgewerkt: '27 december 2026',
    iso: '2026-12-27',
    gepubliceerd: '2026-12-27',
    inhoud: () => (
      <>
        <Opening>Je logt in om het wedstrijdschema op de site van je sportclub te zetten. Bij de gebruikers zie je een beheerder die &quot;officialwp&quot; heet. Klinkt officieel, maar niemand in het bestuur kent die naam.</Opening>
        <KortAntwoord stappen={[
          <><strong>Bel je hostingpartij</strong> (het bedrijf waar je website draait), laat een kopie maken en wijzig je wachtwoorden.</>,
          <><strong>Zet een schone back-up terug</strong>, of laat alle WordPress-bestanden vervangen door verse.</>,
          <><strong>Dicht het lek</strong> (de zwakke plek waardoor de hacker binnenkwam), werk alles bij en wijzig je wachtwoorden nog een keer.</>,
        ]}>
          <p>Is je WordPress-site gehackt, dan is alleen het vreemde bestand of account weghalen niet genoeg. Vaak zit er nog een tweede ingang. Dit is de volgorde die werkt:</p>
        </KortAntwoord>
        <p>Die naam is trouwens niet verzonnen. Beveiligingsbedrijf Sucuri vond in 2025 malware (kwaadaardige software) die in WordPress stiekem een beheerder met de naam &quot;officialwp&quot; aanmaakte (<a href="https://securityaffairs.com/180311/malware/stealth-backdoor-found-in-wordpress-mu-plugins-folder.html" rel="noopener">Security Affairs, juli 2025</a>).</p>
        <p>Weet je nog niet zeker of je gehackt bent? Begin dan bij <Link href="/artikelen/website-gehackt-controleren">de signalen van een gehackte website</Link>. Dit artikel gaat over het schoonmaken.</p>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#zelf-doen">Kun je een gehackte WordPress-site zelf herstellen?</a></li>
            <li><a href="#eerst">Wat doe je voordat je gaat opschonen?</a></li>
            <li><a href="#back-up">Back-up terugzetten of opschonen?</a></li>
            <li><a href="#opschonen">WordPress opschonen: wat moet je nalopen?</a></li>
            <li><a href="#malware-scan">Welke malwarescan voor WordPress heb je nodig?</a></li>
            <li><a href="#terug">Waarom komt een WordPress-hack soms terug?</a></li>
            <li><a href="#klaar">Wanneer is je site weer schoon?</a></li>
          </ol>
        </nav>

        <h2 id="zelf-doen">Kun je een gehackte WordPress-site zelf herstellen?</h2>
        <p>Deels. Bellen, wachtwoorden wijzigen en controleren kun je prima zelf. Voor het opschonen moet iemand in de bestanden en de database, en daar gaat snel iets stuk. De database is het archief van je site: daar staan je teksten, gebruikers en bestellingen in.</p>
        <Kaartjes items={[
          { icoon: 'persoon', titel: <>Dit doe je zelf</>, tekst: <p>Noteren wat je ziet, je hostingpartij bellen, wachtwoorden wijzigen, gebruikers nalopen in je dashboard (het scherm waarin je je site beheert) en achteraf controleren.</p> },
          { icoon: 'server', titel: <>Dit laat je liever doen</>, tekst: <p>Bestanden vervangen, de database doorzoeken en uitzoeken hoe de hacker binnenkwam.</p> },
        ]} />
        <p>Heb je een webshop, of bewaar je gegevens van klanten of leden? Schakel dan altijd hulp in. Je moet dan ook weten of er gegevens zijn meegenomen.</p>

        <h2 id="eerst">Wat doe je voordat je gaat opschonen?</h2>
        <p>Eerst zorgen dat het niet erger wordt. Vergelijk het met een lekkage: je draait de kraan dicht voordat je gaat dweilen.</p>
        <Stappen items={[
          { titel: <>Schrijf op wat je ziet</>, tekst: <p>Wat klopt er niet, sinds wanneer, en wat is er kort daarvoor veranderd? Denk aan een nieuwe plugin (een uitbreiding van je site). Zo is later makkelijker te vinden waar het misging.</p> },
          { titel: <>Neem contact op met je hostingpartij</>, tekst: <p>Zij zien of ook andere sites geraakt zijn en welke back-ups er zijn. Onderaan dit blok staat een bericht dat je kunt sturen.</p> },
          { titel: <>Laat een kopie maken van de besmette site</>, tekst: <p>Dat klinkt gek, maar WordPress raadt het zelf ook aan. Gaat er bij het opschonen iets mis, dan ben je niet alles kwijt. Bewaar de kopie apart en zet hem nooit zomaar terug.</p> },
          { titel: <>Laat de site tijdelijk afsluiten</>, tekst: <p>Dan lopen bezoekers geen risico. Vraag je hostingpartij om dat op de server te doen, de computer waar je site op staat. Een plugin met &quot;we zijn zo terug&quot; verbergt alleen de voorkant; een hacker kan er dan soms nog steeds in.</p> },
          { titel: <>Wijzig alle wachtwoorden en log iedereen uit</>, tekst: <><p>Kijk eerst je computer na met een virusscanner, want soms is een wachtwoord daar gestolen. Wijzig daarna de wachtwoorden van WordPress (alle beheerders), je hosting, je mail en FTP (daarmee zet je bestanden op de server).</p><p>Laat het wachtwoord van de database door je hostingpartij wijzigen. Dat moet op twee plekken tegelijk, anders ligt je site plat. Vraag ze ook de &quot;secret keys&quot; te vernieuwen. Met die nieuwe geheime codes wordt iedereen die is ingelogd eruit gezet, ook de hacker. Een verborgen ingang blijft wel werken tot die is weggehaald.</p></> },
        ]} />
        <p>De meeste van deze stappen staan ook in de <a href="https://wordpress.org/documentation/article/faq-my-site-was-hacked/" rel="noopener">officiële handleiding van WordPress voor gehackte sites</a> (bijgewerkt in juli 2026).</p>
        <Bericht onderwerp={<>Mijn WordPress-site is gehackt, kunnen jullie helpen?</>}>
          <p>Hoi,</p>
          <p>Mijn WordPress-site [jouwdomein.nl] is gehackt. Ik zag op [datum] het volgende: [wat je ziet].</p>
          <p>Kunnen jullie:</p>
          <p>- een kopie maken van de site zoals die nu is, en die apart bewaren?</p>
          <p>- de site tijdelijk afsluiten voor bezoekers?</p>
          <p>- het wachtwoord van de database en de secret keys vernieuwen?</p>
          <p>- laten weten van welke datums jullie een back-up hebben, van bestanden én database?</p>
          <p>- de logbestanden (het logboek van de server) bewaren en kijken hoe de hacker binnenkwam?</p>
          <p>- nagaan of er andere sites op mijn account zijn geraakt?</p>
          <p>Zetten jullie nog niets terug zonder overleg? Laat me ook weten wat jullie zelf kunnen opschonen en wat dat kost.</p>
        </Bericht>

        <h2 id="back-up">Back-up terugzetten of opschonen?</h2>
        <p>Heb je een back-up van vóór de hack? Dan is terugzetten meestal de snelste weg. Het lastige is de datum: een hacker kan al weken binnen zijn voordat jij iets merkt.</p>
        <table>
          <thead>
            <tr><th>Jouw situatie</th><th>Beste keuze</th><th>Let op</th></tr>
          </thead>
          <tbody>
            <tr><td>Je weet wanneer het misging en hebt een oudere back-up</td><td>Back-up terugzetten</td><td>Laat eerst alle bestanden van de huidige site weghalen (je hebt de kopie). Anders blijven bestanden van de hacker staan.</td></tr>
            <tr><td>Je weet niet sinds wanneer</td><td>Opschonen, of de back-up eerst laten onderzoeken</td><td>In de back-up kan de hack al zitten.</td></tr>
            <tr><td>Je hebt een webshop met nieuwe bestellingen</td><td>Laten doen door een specialist</td><td>Met een oude back-up ben je de bestellingen van daarna kwijt.</td></tr>
            <tr><td>Je hebt geen back-up</td><td>Opschonen</td><td>Vraag het na: je hostingpartij heeft er soms toch een.</td></tr>
          </tbody>
        </table>
        <p>Ook na een back-up ben je niet klaar. Het lek waardoor de hacker binnenkwam, zit daar nog in. Laat dus meteen alles bijwerken, vóórdat de site weer opengaat.</p>

        <h2 id="opschonen">WordPress opschonen: wat moet je nalopen?</h2>
        <p>Schoonmaken betekent vooral: vervangen door verse bestanden, niet zoeken naar het ene foute regeltje. Deze lijst kun je samen met je webbouwer aflopen.</p>
        <table>
          <thead>
            <tr><th>Onderdeel</th><th>Waarom</th><th>Wat er moet gebeuren</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>WordPress zelf</strong> (mappen wp-admin en wp-includes)</td><td>Tussen honderden bestanden valt één extra bestand niet op</td><td>Beide mappen vervangen door verse van WordPress.org, in dezelfde versie. Ook de losse WordPress-bestanden ernaast, behalve wp-config.php: dat bevat je eigen instellingen</td></tr>
            <tr><td><strong>Plugins en thema&apos;s</strong></td><td>Plugins (uitbreidingen) en thema&apos;s (het uiterlijk van je site) zijn vaak de ingang, en een goede verstopplek</td><td>Weg wat je niet gebruikt, de rest vervangen door een verse download van de maker</td></tr>
            <tr><td><strong>De map mu-plugins</strong></td><td>Plugins in deze map staan altijd aan. In je dashboard staan ze apart, onder &quot;Must-use&quot;</td><td>Alles nalopen. Sommige hostingpartijen zetten hier zelf iets neer, dus vraag dat eerst</td></tr>
            <tr><td><strong>De map uploads</strong></td><td>Hier horen foto&apos;s en pdf&apos;s, geen programmaatjes</td><td>Zoeken naar bestanden die eindigen op .php en die laten beoordelen</td></tr>
            <tr><td><strong>.htaccess en wp-config.php</strong></td><td>Twee bestanden met instellingen. Een hacker kan hierin regelen dat bezoekers naar een andere site gaan</td><td>Regel voor regel laten bekijken</td></tr>
            <tr><td><strong>De database</strong></td><td>Hier kunnen spamlinks en verborgen code in staan</td><td>Laten doorzoeken op vreemde links en stukjes programmacode</td></tr>
            <tr><td><strong>Gebruikers</strong></td><td>Met een eigen account kan de hacker zo weer inloggen</td><td>Onbekende beheerders weg, ook bij je hosting, FTP en mail. Open ook elke gebruiker en verwijder &quot;applicatiewachtwoorden&quot; die je niet kent: dat zijn extra sleutels voor apps</td></tr>
          </tbody>
        </table>
        <div className="notice"><p><strong>Goed om te weten:</strong> de knop om WordPress opnieuw te installeren in je dashboard is hier niet genoeg. Die schrijft vooral over bestaande bestanden heen. Extra bestanden van de hacker kunnen dan blijven staan, waarschuwt WordPress.</p></div>
        <p>Verwijder plugins ook niet zomaar via je dashboard. Sommige wissen dan meteen hun instellingen, zoals je formulieren. Een specialist kan die instellingen soms nog uit de kopie halen, maar voorkomen is prettiger.</p>

        <h2 id="malware-scan">Welke malwarescan voor WordPress heb je nodig?</h2>
        <p>Het liefst twee: één van buiten en één van binnen. Ze zien elk iets anders, en geen van beide vindt alles.</p>
        <Kaartjes items={[
          { icoon: 'zoeken', titel: <>Scan van buiten</>, tekst: <p>Kijkt naar je site zoals een bezoeker dat doet, en vindt zichtbare malware. Bijvoorbeeld <a href="https://sitecheck.sucuri.net" rel="noopener">Sucuri SiteCheck</a>, gratis en in het Engels.</p> },
          { icoon: 'stekker', titel: <>Scan van binnen</>, tekst: <p>Een plugin die je bestanden doorzoekt, zoals <a href="https://wordpress.org/plugins/wordfence/" rel="noopener">Wordfence</a>. Handig, maar op een gehackte site kan een hacker ook die plugin misleiden.</p> },
        ]} />
        <p>&quot;Niets gevonden&quot; betekent dus niet automatisch dat je site schoon is. Zie het als een extra controle na het opschonen, niet als vervanging ervan.</p>
        <p>De scan van Hackwijzer is geen malwarescanner. Die laat iets anders zien: of er verouderde software zichtbaar is en of je beveiligingsinstellingen kloppen. Handig als volgende stap, maar het zegt niet of de hack weg is.</p>
        <ScanHalverwege>Weer online? Kijk of er van buitenaf nog zwakke plekken te zien zijn.</ScanHalverwege>

        <h2 id="terug">Waarom komt een WordPress-hack soms terug?</h2>
        <p>Omdat er een achterdeur is blijven zitten: een verborgen ingang waarmee de hacker terug kan komen. Sucuri maakte in 2023 bijna 40.000 gehackte websites schoon en vond bij 49 procent minstens één achterdeur (<a href="https://sucuri.net/reports/2023-hacked-website-report/" rel="noopener">Sucuri, rapport over 2023</a>).</p>
        <p>Stel, een bakker haalt een vreemde plugin weg en de site werkt weer. Een week later is de plugin terug. Dan is dit meestal de oorzaak:</p>
        <ul>
          <li><strong>Het lek staat nog open.</strong> Laat de oude plugin bijwerken of verwijderen.</li>
          <li><strong>Er is nog een geheim account.</strong> Loop alle beheerders na, ook die bij je hosting.</li>
          <li><strong>Een andere site op hetzelfde account is ook besmet.</strong> Denk aan een oude testversie of de site van een vorige actie. Schoon die ook op, of haal hem weg.</li>
          <li><strong>Je wachtwoord ligt nog op straat.</strong> Wijzig het opnieuw, vanaf een schone computer.</li>
        </ul>

        <h2 id="klaar">Wanneer is je site weer schoon?</h2>
        <p>Honderd procent zekerheid krijg je niet, maar met deze stappen kom je een heel eind:</p>
        <Stappen items={[
          { titel: <>Werk alles bij</>, tekst: <p>WordPress, plugins, thema&apos;s en PHP (de programmeertaal waar WordPress op draait).</p> },
          { titel: <>Wijzig nog een keer je wachtwoorden</>, tekst: <p>Ja, weer. Zolang de site besmet was, kon de hacker je nieuwe wachtwoord misschien meelezen. Zet meteen tweestapsverificatie aan: inloggen met een extra code op je telefoon.</p> },
          { titel: <>Kijk door de ogen van een klant</>, tekst: <p>Klik in Google op je eigen site, ook op je telefoon zonder wifi. Kom je gewoon op je eigen pagina uit?</p> },
          { titel: <>Vraag Google om een nieuwe beoordeling</>, tekst: <p>Alleen als Google een waarschuwing gaf, en pas als alles is opgelost. Het duurt enkele dagen tot weken. <Link href="/artikelen/website-gehackt-controleren#wat-nu">Zo vraag je die beoordeling aan</Link>.</p> },
          { titel: <>Controleer een maand lang elke week</>, tekst: <p>Kijk naar je gebruikers, je plugins en je zoekresultaten. Komt er iets vreemds terug, dan is er een ingang gemist.</p> },
        ]} />
        <p>Zijn er misschien gegevens van klanten of leden ingezien? Dan moet je dat soms binnen 72 uur melden. Die tijd loopt vanaf het moment dat je het ontdekt, dus wacht niet tot de site schoon is. Lees <Link href="/artikelen/website-gehackt-controleren#melden">wanneer je een hack moet melden</Link>.</p>
        <p>Laat je het opschonen doen? Vraag dan vooraf drie dingen: wat is de vaste prijs, zoek je ook uit hoe de hacker binnenkwam, en wat gebeurt er als de hack terugkomt? Wat beveiliging verder kost, staat in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat kost website-beveiliging</Link>.</p>
        <p>Is alles weer rustig, neem dan een uurtje voor <Link href="/artikelen/wordpress-website-beveiligen">je WordPress-site beveiligen in tien stappen</Link>. Dan is de kans op een tweede keer een stuk kleiner.</p>
      </>
    ),
  },
  {
    slug: 'onderzoek-veiligheid-websites-kleine-ondernemers',
    thema: 'testen',
    leesOok: ['hoe-veilig-is-mijn-website', 'meest-voorkomende-website-lekken', 'kosten-website-beveiligen-mkb'],
    titel: '4 op de 10 websites van kappers, clubs en webshops hebben duidelijke zwakke plekken',
    seotitel: 'Onderzoek: hoe veilig zijn kleine websites?',
    kort: 'Onderzoek: 300 kleine websites',
    omschrijving: 'We controleerden 300 websites van kappers, sportclubs en webshops. Bekijk de cijfers van A tot F per groep, wat er het vaakst misgaat en wat je eraan doet.',
    bijgewerkt: '23 december 2026',
    iso: '2026-12-23',
    gepubliceerd: '2026-12-23',
    inhoud: () => (
      <>
        <Opening>De website van de kapsalon is ooit gemaakt door een neef. Die van de tennisclub door een oud-bestuurslid. Ze doen het nog, dus niemand kijkt ernaar om. Hoe veilig zijn zulke websites eigenlijk? We hebben er 300 nagekeken.</Opening>
        <KortAntwoord stappen={[
          <><strong>39 procent</strong> krijgt een D, E of F: duidelijke zwakke plekken of erger.</>,
          <><strong>24 procent</strong> krijgt een A of B: goed op orde, of alleen kleine verbeterpunten.</>,
          <><strong>Kappers</strong> scoren het slechtst: 54 procent krijgt een D, E of F. Webshops scoren het best: daar is dat 29 procent.</>,
        ]}>
          <p>Hoe veilig zijn websites van kleine ondernemers en clubs? Van de 300 die we bekeken, hebben bijna 4 op de 10 duidelijke zwakke plekken. Meestal gaat het om instellingen en updates die iemand vergeten is, en die zijn goed op te lossen.</p>
        </KortAntwoord>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#cijfers">Welk cijfer krijgen kleine websites?</a></li>
            <li><a href="#misgaat">Wat gaat er het vaakst mis?</a></li>
            <li><a href="#verschil">Waarom scoren webshops beter dan kappers?</a></li>
            <li><a href="#doen">Wat kun je zelf doen?</a></li>
            <li><a href="#methode">Hoe is dit onderzocht?</a></li>
            <li><a href="#gebruiken">Mag je deze cijfers gebruiken?</a></li>
          </ol>
        </nav>

        <h2 id="cijfers">Welk cijfer krijgen kleine websites?</h2>
        <p>Elke website kreeg een cijfer van A (goed op orde) tot F (direct actie nodig). We keken naar 100 kappers, 100 sportclubs en 100 webshops.</p>
        <CijferVerdeling
          titel="Cijfers per groep"
          rijen={[
            { naam: 'Kappers', aantallen: { A: 2, B: 9, C: 35, D: 23, E: 20, F: 11 } },
            { naam: 'Sportclubs', aantallen: { A: 0, B: 19, C: 46, D: 15, E: 16, F: 4 } },
            { naam: 'Webshops', aantallen: { A: 2, B: 41, C: 28, D: 15, E: 10, F: 4 } },
            { naam: 'Alle 300', aantallen: { A: 4, B: 69, C: 109, D: 53, E: 46, F: 19 } },
          ]}
          bron="Bron: Hackwijzer, 300 websites, gemeten op 23 december 2026. Door afronding tellen de procenten niet altijd op tot 100."
        />
        <p>Een C kwam het vaakst voor. Er is dan geen groot gat, maar wel een paar dingen om aan te pakken. Een A is zeldzaam: 4 van de 300.</p>
        <p>Goed nieuws is er ook. Bij 298 van de 300 websites klopte het certificaat op het hoofdadres. Dat is het slotje in je browser, en dat zorgt dat gegevens versleuteld worden verstuurd.</p>

        <h2 id="misgaat">Wat gaat er het vaakst mis?</h2>
        <Balken
          titel="Bij hoeveel websites vonden we dit?"
          items={[
            { naam: 'Nepmail uit naam van het bedrijf wordt niet geweigerd', pct: 72 },
            { naam: 'Browser krijgt niet de opdracht altijd de beveiligde versie te openen', pct: 58 },
            { naam: 'Cookies zijn niet goed afgeschermd', pct: 38 },
            { naam: 'Verouderde software', pct: 20 },
            { naam: 'Oude versleuteling staat nog aan', pct: 13 },
          ]}
          bron="Bron: Hackwijzer, 300 websites, december 2026. Eén website kan meerdere punten hebben. Bij cookies gaat het in 28 van de 114 gevallen om een Shopify-winkel, waar je dit niet zelf instelt."
        />
        <Kaartjes items={[
          { icoon: 'mail', titel: 'Nepmail', tekst: <>Zonder een strenge DMARC-regel (een instelling bij je domeinnaam) kan een oplichter makkelijker mailen met jouw adres als afzender. Zo stel je hem in: <Link href="/artikelen/spf-dkim-dmarc-uitleg#instellen">DMARC stap voor stap</Link>.</> },
          { icoon: 'slot', titel: 'Altijd beveiligd openen', tekst: <>De instelling HSTS vertelt de browser dat hij na het eerste bezoek alleen nog de beveiligde versie opent. Dat helpt bijvoorbeeld op openbare wifi. Lees <Link href="/artikelen/ssl-certificaat-en-https-uitleg#hsts">of je HSTS nodig hebt</Link>.</> },
          { icoon: 'persoon', titel: 'Cookies', tekst: <>Een cookie onthoudt bijvoorbeeld dat je bent ingelogd. Zonder afscherming is hij makkelijker te misbruiken. Vaak kan je webbouwer <Link href="/artikelen/security-headers-uitleg#cookies">dit aanpassen</Link>. Bij Shopify en Wix kan dat meestal niet zelf.</> },
          { icoon: 'update', titel: 'Oude software', tekst: <>Van oude versies zijn zwakke plekken vaak openbaar bekend. Bijwerken helpt, het liefst <Link href="/artikelen/wordpress-website-beveiligen#updates">automatisch</Link>.</> },
        ]} />

        <ScanHalverwege>Benieuwd welk cijfer jouw website krijgt? Het is dezelfde scan als in dit onderzoek.</ScanHalverwege>

        <h2 id="verschil">Waarom scoren webshops beter dan kappers?</h2>
        <p>Van de webshops krijgt 43 procent een A of B, van de kappers 11 procent. Dat verschil is te groot om toeval te zijn. Waarschijnlijk spelen drie dingen mee.</p>
        <ul>
          <li><strong>Het webwinkelsysteem doet veel.</strong> 28 van de 100 webshops draaien op Shopify, waar het bedrijf erachter de updates en veel instellingen regelt. 23 daarvan kregen een B, de andere 5 een C.</li>
          <li><strong>Updates blijven liggen.</strong> Bij 29 procent van de kappers zagen we verouderde software, tegen 17 procent van de webshops.</li>
          <li><strong>Het keurmerk.</strong> De webshops komen van de ledenlijst van een keurmerk. Zij zijn misschien beter verzorgd dan de gemiddelde webshop.</li>
        </ul>
        <h3>En de sportclubs?</h3>
        <p>Sportclubs zitten ertussenin. Zij hebben vaker oude versleuteling aanstaan: 24 procent, tegen 6 procent bij kappers. Dat is meestal een schakelaar bij de hostingpartij, het bedrijf waar de website draait. Lees <Link href="/artikelen/ssl-certificaat-en-https-uitleg#oude-versleuteling">wat oude versleuteling is</Link>.</p>

        <h2 id="doen">Wat kun je zelf doen?</h2>
        <Stappen items={[
          { titel: 'Kijk waar je staat', tekst: <>Doe de <Scan />. Je ziet per punt wat er aan de hand is.</> },
          { titel: 'Begin met updates', tekst: 'Bij ongeveer de helft van de websites met een D, E of F zagen we verouderde software. Pak die als eerste aan.' },
          { titel: 'Stuur de rest door', tekst: 'De meeste andere punten zijn instellingen. Je webbouwer of hostingpartij weet waar die zitten.' },
        ]} />
        <Bericht onderwerp="Kun je deze vier punten nakijken?">
          <p>Hoi,</p>
          <p>Kun je voor mijn website nakijken of alle software is bijgewerkt, of TLS 1.0 en 1.1 uit staan, of HSTS aan staat en of mijn domein een DMARC-regel heeft die nepmail weigert? Laat je me weten wat je hebt aangepast?</p>
          <p>Alvast bedankt!</p>
        </Bericht>
        <p>Meer over de zwakke plekken zelf lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende website-lekken</Link>.</p>

        <h2 id="methode">Hoe is dit onderzocht?</h2>
        <ul>
          <li><strong>Welke websites?</strong> We trokken een willekeurige steekproef. Kappers en sportclubs komen uit <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMap</a> (© OpenStreetMap-bijdragers), webshops uit de openbare ledenlijst van WebwinkelKeur. Alleen websites met een eigen domeinnaam deden mee. Grote ketens lieten we weg.</li>
          <li><strong>Wat telde niet mee?</strong> Websites die niet werkten, te koop stonden, doorstuurden naar een ander adres of onze scan weigerden. Daarvoor kwam de volgende van de lijst in de plaats, tot er 100 per groep waren.</li>
          <li><strong>Hoe is er gemeten?</strong> Met de gratis scan van Hackwijzer, op 23 december 2026. Die bekijkt alleen wat elke bezoeker kan zien. <Link href="/scanner#cijfer">Zo komt het cijfer tot stand</Link>.</li>
          <li><strong>Wat is verouderd?</strong> WordPress ouder dan de laatste twee hoofdversies, of de voorlaatste zonder de laatste update. Ook twee veelgebruikte bouwstenen telden mee: PHP (ouder dan 8.2) en jQuery (ouder dan 3.5). We zien alleen versies die een website zelf laat zien, dus in het echt kan het vaker voorkomen.</li>
        </ul>
        <div className="notice"><p><strong>Goed om te weten:</strong> per groep kan het echte percentage ongeveer 10 hoger of lager liggen, voor alle 300 samen ongeveer 6. Kleine verschillen zeggen dus weinig. De uitkomst geldt voor deze drie groepen, niet voor alle bedrijven in Nederland. En een goed cijfer is geen garantie: de binnenkant van een website zie je van buitenaf niet.</p></div>
        <p>Zoek je cijfers over het hele bedrijfsleven? Het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024" rel="noopener">CBS</a> meet elk jaar bedrijfswebsites met Internet.nl, een andere meetlat met een eigen score.</p>

        <h2 id="gebruiken">Mag je deze cijfers gebruiken?</h2>
        <p>Ja, graag zelfs. Je mag de cijfers en grafieken overnemen met Hackwijzer als bron en een link naar deze pagina. We noemen geen namen van onderzochte websites, ook niet op verzoek.</p>
        <p>Schrijf je voor een vakblad of brancheorganisatie en wil je meer weten over jouw groep? <Link href="/contact">Neem contact op</Link>.</p>
      </>
    ),
  },
  {
    slug: 'melding-website-niet-veilig',
    thema: 'slotje',
    leesOok: ['ssl-certificaat-en-https-uitleg', 'hoe-veilig-is-mijn-website', 'website-gehackt-controleren'],
    titel: 'Website niet veilig? Zo lees je de melding en los je het op',
    seotitel: 'Melding website niet veilig? Zo los je het op',
    kort: 'Melding "website niet veilig"',
    omschrijving: 'Je website geeft de melding "niet veilig". Lees per melding in Chrome en Safari wat er aan de hand is, of je gehackt bent en wat je nu doet.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    gepubliceerd: '2026-12-22',
    inhoud: () => (
      <>
        <Opening>In de groepsapp van de korfbalclub verschijnt een schermafbeelding. &quot;Is onze site gehackt?&quot; Boven het wedstrijdschema staat dat de website niet veilig is. Jij beheert de site, pakt je telefoon en ziet niets geks. Wie heeft er gelijk?</Opening>
        <KortAntwoord stappen={[
          <><strong>Vraag</strong> om een schermafbeelding en het precieze adres.</>,
          <><strong>Vergelijk</strong> de melding met de vier hieronder.</>,
          <><strong>Stuur</strong> het bericht verderop naar je hostingpartij, het bedrijf waar je site draait.</>,
        ]}>
          <p>Krijgt je website de melding &quot;niet veilig&quot;, dan is meestal de beveiligde verbinding niet in orde. Je bent dan waarschijnlijk niet gehackt. Alleen bij een rode waarschuwing voor een gevaarlijke site moet je daar wel van uitgaan.</p>
        </KortAntwoord>

        <nav className="toc" aria-label="Inhoud van dit artikel">
          <p>In dit artikel</p>
          <ol>
            <li><a href="#welke-melding">Welke melding geeft je website?</a></li>
            <li><a href="#gehackt">Is mijn website gehackt als er &quot;niet veilig&quot; staat?</a></li>
            <li><a href="#chrome">Waarom vraagt Chrome nu eerst toestemming?</a></li>
            <li><a href="#safari">Wat betekent &quot;Niet veilig&quot; in Safari?</a></li>
            <li><a href="#alleen-klant">Waarom ziet een klant de melding en ik niet?</a></li>
            <li><a href="#oplossen">Website niet veilig: hoe los je het op?</a></li>
            <li><a href="#bezoeker">Wat zeg je tegen je bezoekers?</a></li>
          </ol>
        </nav>

        <h2 id="welke-melding">Welke melding geeft je website?</h2>
        <p>&quot;Niet veilig&quot; is een verzamelnaam voor vier verschillende meldingen. De woorden verschillen per browser, dus let vooral op waar de melding staat en hoe die eruitziet.</p>
        <table>
          <thead><tr><th>Wat je ziet</th><th>Wat er aan de hand is</th><th>Haast?</th></tr></thead>
          <tbody>
            <tr><td><strong>1. Tekst naast je webadres:</strong> &quot;Niet veilig&quot; of &quot;Niet beveiligd&quot;</td><td>De pagina gaat leesbaar over het internet, dus zonder versleuteling (een soort geheimschrift). Een ander kan onderweg meelezen.</td><td>Deze week regelen</td></tr>
            <tr><td><strong>2. Een vraag vooraf:</strong> Chrome wil weten of je echt door wilt gaan</td><td>Chrome kreeg op dit adres geen beveiligde verbinding.</td><td>Deze week regelen</td></tr>
            <tr><td><strong>3. Een heel scherm:</strong> de verbinding is &quot;niet privé&quot; of &quot;niet veilig&quot;</td><td>Meestal is er iets mis met je certificaat: het digitale bewijs dat een bezoeker echt met jouw site praat. Vaak is het verlopen.</td><td>Vandaag, want bezoekers haken af</td></tr>
            <tr><td><strong>4. Een helemaal rood scherm:</strong> &quot;Gevaarlijke site&quot;</td><td>Google denkt dat je site bezoekers oplicht of schadelijke software verspreidt.</td><td>Nu meteen</td></tr>
          </tbody>
        </table>

        <h2 id="gehackt">Is mijn website gehackt als er &quot;niet veilig&quot; staat?</h2>
        <p>Bij de eerste drie meldingen meestal niet. Ze gaan over de weg tussen je bezoeker en je site. De vierde gaat over de site zelf.</p>
        <Vergelijk
          links={{ titel: <>De weg is niet beveiligd</>, tekst: <p>Meldingen 1, 2 en 3. Je site kan verder prima zijn. Je hostingpartij kan dit vaak snel oplossen.</p> }}
          rechts={{ titel: <>De site is niet te vertrouwen</>, tekst: <p>Melding 4. Er staat waarschijnlijk iets op je site dat jij er niet op hebt gezet. Een nieuw certificaat helpt hier niet.</p> }}
          bijschrift={<>Een onveilige weg naar de winkel is iets anders dan een probleem in de winkel.</>}
        />
        <p>Google gebruikt de rode waarschuwing onder meer voor sites met phishing (oplichting met nagemaakte pagina&apos;s) en malware, oftewel schadelijke software (<a href="https://support.google.com/chrome/answer/99020?hl=nl" rel="noopener">Google Chrome Help</a>). Zie je die? Volg dan de stappen in <Link href="/artikelen/website-gehackt-controleren">website gehackt: zo controleer je het</Link>. Daar staat ook hoe je Google na het opschonen om een nieuwe beoordeling vraagt.</p>

        <h2 id="chrome">Waarom vraagt Chrome nu eerst toestemming?</h2>
        <p>Omdat Google de regels heeft aangescherpt. Vanaf Chrome 154, uit het najaar van 2026, vraagt de browser standaard toestemming voordat hij een gewone website zonder https opent (<a href="https://support.google.com/chrome/a/answer/10314655?hl=en" rel="noopener">Chrome-releaseopmerkingen</a>). Https is de beveiligde manier om een website te versturen.</p>
        <p>Een site zonder https valt daardoor veel meer op dan vroeger. Het is ook een uitzondering geworden: op Windows liep volgens <a href="https://blog.google/security/https-by-defau/" rel="noopener">Google in oktober 2025</a> al 98 procent van het bezoek aan openbare sites via https.</p>
        <div className="notice"><p><strong>Let op bij een tweede adres:</strong> ook als je site zelf https heeft, kan de vraag verschijnen. Bijvoorbeeld als jouwclub.nl bezoekers doorstuurt naar www.jouwclub.nl, maar alleen het adres met www een certificaat heeft. Elke tussenstap moet https hebben, schrijft het <a href="https://chromium.googlesource.com/chromium/src/+/main/docs/security/ask-before-http/ask-before-http-adoption-guide.md" rel="noopener">Chrome-team</a>. Denk ook aan een oude domeinnaam die nog doorstuurt.</p></div>
        <ScanHalverwege>Benieuwd of je site met én zonder www goed bereikbaar is via https?</ScanHalverwege>

        <h2 id="safari">Wat betekent &quot;Niet veilig&quot; in Safari?</h2>
        <p>Safari, de browser op iPhone, iPad en Mac, gebruikt dezelfde woorden voor meerdere problemen. Volgens <a href="https://support.apple.com/nl-nl/102279" rel="noopener">Apple</a> (juli 2026) zie je &quot;Niet veilig&quot;, &quot;Website niet veilig&quot; of &quot;Deze verbinding is niet veilig&quot; in deze gevallen:</p>
        <Kaartjes items={[
          { icoon: 'doorsturen', titel: <>Geen https</>, tekst: <p>De site gebruikt nog http, de oude manier zonder versleuteling.</p> },
          { icoon: 'mail', titel: <>Een gevoelig veld zonder https</>, tekst: <p>De pagina vraagt om een wachtwoord of creditcardgegevens, maar is niet versleuteld.</p> },
          { icoon: 'slot', titel: <>Een certificaat dat niet klopt</>, tekst: <p>Het is verlopen of ongeldig.</p> },
          { icoon: 'server', titel: <>Oude versleuteling</>, tekst: <p>Het certificaat is goed, maar je server gebruikt TLS 1.1 of ouder. TLS is de techniek achter het slotje.</p> },
        ]} />
        <p>Zoek je hoe je de melding in Safari uitzet? Daarmee verdwijnt ze hooguit op jouw toestel. Al je bezoekers zien haar nog steeds. Los het dus op bij de website.</p>

        <h2 id="alleen-klant">Waarom ziet een klant de melding en ik niet?</h2>
        <p>Dat komt vaak voor, en de klant heeft meestal gewoon gelijk. Dit zijn bekende redenen:</p>
        <ul>
          <li><strong>Je klant gebruikt een ander adres.</strong> Jij opent www.jouwbakkerij.nl, je klant typt jouwbakkerij.nl of volgt een oude link.</li>
          <li><strong>Chrome weet jouw keuze nog.</strong> Klikte jij eerder op doorgaan, dan onthoudt Chrome dat 15 dagen. Bij elk bezoek begint die termijn opnieuw. Je ziet de vraag dan misschien nooit meer.</li>
          <li><strong>Het ligt aan één apparaat.</strong> Staan de datum en tijd verkeerd, dan lijkt een goed certificaat verlopen. Ook een wifinetwerk waar je eerst moet inloggen, zoals in een hotel, kan een melding geven.</li>
        </ul>
        <p><strong>Zo test je het eerlijk:</strong> open een privévenster (in Chrome heet dat &quot;incognito&quot;) en typ deze vier adressen, met je eigen domeinnaam:</p>
        <ul>
          <li><code>http://jouwbakkerij.nl</code></li>
          <li><code>https://jouwbakkerij.nl</code></li>
          <li><code>http://www.jouwbakkerij.nl</code></li>
          <li><code>https://www.jouwbakkerij.nl</code></li>
        </ul>
        <p>Doe het ook op een telefoon die niet van jou is. Alle vier horen zonder melding op één en hetzelfde https-adres uit te komen.</p>

        <h2 id="oplossen">Website niet veilig: hoe los je het op?</h2>
        <p>Zie je melding 1, 2 of 3 ook op een ander apparaat? Loop dan deze stappen langs. Je hoeft geen technicus te zijn, want het meeste kun je vragen.</p>
        <Stappen items={[
          { titel: <>Kijk of je een certificaat hebt</>, tekst: <p>Doe een <Scan />. Je ziet dan of je certificaat geldig is, of het bij je adres hoort en of http doorstuurt naar https.</p> },
          { titel: <>Zet het aan of vernieuw het</>, tekst: <p>Log in bij je hostingpartij en zoek naar &quot;certificaat&quot; of &quot;SSL&quot;, de oude naam voor de techniek achter het slotje. Gebruik je een websitebouwer zoals Wix of JouwWeb? Kijk dan bij de instellingen van je domeinnaam of vraag het de klantenservice.</p> },
          { titel: <>Stuur iedereen door naar https</>, tekst: <p>Ook wie een oude http-link volgt, moet op het veilige adres uitkomen. Zoek naar &quot;HTTPS forceren&quot; of &quot;doorsturen naar https&quot; en zet dat aan. Zie je die knop niet, vraag er dan om.</p> },
          { titel: <>Controleer formulieren en foto&apos;s</>, tekst: <p>Zie je de melding maar op één pagina? Dan staat daar misschien een formulier dat gegevens nog via http verstuurt. Vraag je webbouwer om dat adres, en oude http-adressen van foto&apos;s, te veranderen in https.</p> },
          { titel: <>Test opnieuw</>, tekst: <p>Open alle vier de adressen nog eens in een privévenster.</p> },
        ]} />
        <p>Staat er een code op het scherm, zoals <code>ERR_CERT_DATE_INVALID</code>? Wat die betekent, vind je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg#foutmelding">de uitleg over SSL-foutmeldingen</Link>. Wil je het laten oplossen, stuur dan dit bericht:</p>
        <Bericht onderwerp={<>Bezoekers zien &quot;niet veilig&quot; op mijn website</>}>
          <p>Hoi,</p>
          <p>Bezoekers van [jouwdomein.nl] krijgen de melding dat de website niet veilig is. Een schermafbeelding zit erbij.</p>
          <p>Willen jullie controleren of:</p>
          <p>1. er een geldig certificaat is voor het adres met én zonder www;<br />2. het certificaat automatisch wordt verlengd;<br />3. alle http-adressen doorsturen naar https, ook die van oude domeinnamen;<br />4. er geen onderdelen meer via http worden geladen;<br />5. alleen TLS 1.2 en 1.3 aanstaan?</p>
          <p>Laat me weten wat de oorzaak was en wanneer het is opgelost.</p>
        </Bericht>
        <Uitslag cijfer="F" tekst={<p><strong>Werkt https niet, of is je certificaat verlopen of ongeldig? Dan geeft onze scan altijd een F.</strong> Dat klinkt streng, maar is vaak met één aanpassing opgelost. Hoe we rekenen, lees je bij <Link href="/scanner">hoe we scannen</Link>.</p>} />

        <h2 id="bezoeker">Wat zeg je tegen je bezoekers?</h2>
        <p>Wees eerlijk en kort. Zolang de melding er staat, kunnen mensen beter geen wachtwoord, betaalgegevens of formulier invullen. Zeg nooit dat ze de waarschuwing mogen wegklikken.</p>
        <p>In de groepsapp van de korfbalclub kan dit genoeg zijn: &quot;Bedankt voor het melden. Er is een probleem met de beveiligde verbinding van onze site. We laten het oplossen. Vul tot die tijd niets in op de site.&quot; Bij een rode waarschuwing vraag je mensen om de site helemaal niet te bezoeken.</p>
        <p>Is het opgelost, kijk dan ook naar de rest. Een veilige verbinding zegt niets over oude software of zwakke wachtwoorden. Hoe je dat nagaat, lees je in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe veilig is mijn website</Link>. Kom je er niet uit? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
  {
    slug: 'hoe-veilig-is-mijn-website',
    thema: 'testen',
    leesOok: ['meest-voorkomende-website-lekken', 'kosten-website-beveiligen-mkb', 'onderzoek-veiligheid-websites-kleine-ondernemers'],
    titel: 'Hoe veilig is mijn website? Zo test je het in twee delen',
    seotitel: 'Hoe veilig is mijn website? Zo test je het',
    kort: 'Hoe veilig is mijn website?',
    omschrijving: 'Is je website veilig of hackbaar? Lees wat een gratis scan wel en niet ziet, welke uitslag je eerst aanpakt en wat je je webbouwer vraagt.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <Opening>Je webbouwer zegt dat alles goed staat. Maar op de sportclub hoor je dat de site van een ander bedrijf plat ligt na een hack. Hoe weet je nu of die van jou wél veilig is?</Opening>
        <KortAntwoord stappen={[
          <><strong>Buitenkant:</strong> doe een gratis scan. Die duurt een minuut.</>,
          <><strong>Binnenkant:</strong> stel je webbouwer vijf vragen.</>,
          <><strong>Aanpakken:</strong> begin bij het slotje en verouderde software.</>,
        ]}>
          <p>Hoe veilig je website is, test je in twee delen: de buitenkant en de binnenkant. Zijn beide op orde, dan heb je de belangrijkste dingen goed geregeld. Een garantie dat je nooit gehackt wordt, bestaat niet.</p>
        </KortAntwoord>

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
        <p>Eerlijk antwoord: elke website kan in principe gehackt worden. De vraag is hoe makkelijk.</p>
        <p>De meeste hacks bij kleine sites zijn geen gerichte aanval. Programma&apos;s zoeken het internet af naar sites met een bekend lek, bijvoorbeeld in een plugin (een uitbreiding van je website) die al maanden geen update kreeg. Vergelijk het met een fietsendief: die pakt de fiets zonder slot.</p>
        <p>Hoe staan anderen ervoor? In ons <Link href="/artikelen/onderzoek-veiligheid-websites-kleine-ondernemers">onderzoek onder 300 kleine websites</Link> had 39 procent duidelijke zwakke plekken.</p>
        <p>Met updates, goede wachtwoorden en een paar instellingen is jouw site geen makkelijk doelwit meer. Welke plekken het vaakst openstaan, lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken in websites</Link>.</p>

        <h2 id="testen">Hoe test je gratis hoe veilig je website is?</h2>
        <Stappen items={[
          { titel: <>Vul je webadres in</>, tekst: <p>Bij een gratis scanner, bijvoorbeeld de <Scan /> van Hackwijzer. Je hebt geen wachtwoord of account nodig.</p> },
          { titel: <>De scanner kijkt van buitenaf</>, tekst: <p>Hij opent je homepage zoals een gewone bezoeker en bekijkt openbare gegevens over je domein. Er wordt niets aangevallen of ingevuld. Andere pagina&apos;s, de inlog en een bestelproces bekijkt hij niet.</p> },
          { titel: <>Je krijgt een uitslag</>, tekst: <p>Een cijfer van A tot F, met per onderdeel wat goed gaat en wat beter kan.</p> },
        ]} />
        <p>Dit controleert de scan van Hackwijzer onder meer:</p>
        <Kaartjes items={[
          { icoon: 'slot', titel: <>Het slotje</>, tekst: <p>Is je SSL-certificaat (het bewijs dat gegevens versleuteld worden verstuurd) geldig, en verloopt het niet binnenkort?</p> },
          { icoon: 'doorsturen', titel: <>Doorsturen naar https</>, tekst: <p>Komt iedereen op de beveiligde versie van je adres terecht?</p> },
          { icoon: 'schild', titel: <>Beveiligingsinstellingen</>, tekst: <p>Kleine regels van je server, security headers genoemd, die de browser vertellen hoe streng hij moet zijn.</p> },
          { icoon: 'update', titel: <>Verouderde software</>, tekst: <p>Zijn er oude versies zichtbaar van bijvoorbeeld WordPress of PHP, de programmeertaal waarin veel sites draaien?</p> },
          { icoon: 'mail', titel: <>E-mail en domein</>, tekst: <p>Staan SPF en DMARC goed? Die maken nepmail uit jouw naam lastiger. Ze helpen ook als je <Link href="/artikelen/mail-komt-in-spam-terecht">eigen mail in de spam komt</Link>.</p> },
          { icoon: 'code', titel: <>Cookies</>, tekst: <p>Zijn de kleine bestandjes die je browser onthoudt goed beveiligd?</p> },
        ]} />
        <p>De volledige lijst staat op <Link href="/scanner">hoe we scannen</Link>.</p>
        <div className="notice"><p><strong>Goed om te weten:</strong> zoek je een manier om te controleren of een webshop betrouwbaar is voordat je iets koopt? Dat is een andere vraag. Een veiligheidsrapport zegt iets over de techniek, niet over of de verkoper eerlijk is. Gebruik daarvoor onze checklist <Link href="/is-deze-website-te-vertrouwen">Is deze website te vertrouwen?</Link></p></div>
        <ScanHalverwege>Doe deel 1 meteen: test de buitenkant van je eigen site.</ScanHalverwege>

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
        <p>Een A betekent niet automatisch dat alles goed zit. Een scan van buitenaf kijkt naar de voordeur, niet naar wat er binnen gebeurt.</p>
        <Vergelijk
          links={{ titel: <>Buitenkant: ziet de scan</>, tekst: <p>Het slotje, je instellingen, je maildomein en zichtbare versies van je software.</p> }}
          rechts={{ titel: <>Binnenkant: ziet de scan niet</>, tekst: <p>Je plugins en thema&apos;s, je wachtwoorden, je back-ups en wie er allemaal kan inloggen.</p> }}
          bijschrift={<>Daarom bestaat de test uit twee delen.</>}
        />
        <p>Een scan ziet ook niet altijd of je site al gehackt is. Verborgen spampagina&apos;s of een doorverwijzing die alleen bezoekers uit Google krijgen, vind je zo niet. Twijfel je? Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="vragen">Hoe weet ik of mijn website goed beveiligd is? Vijf vragen</h2>
        <p>Je hoeft dit niet zelf te kunnen, je moet het alleen kunnen vragen. Krijg je op alle vijf een duidelijk &quot;ja&quot;, dan zit het meestal goed.</p>
        <Stappen items={[
          { titel: <>Wordt alles minstens elke maand bijgewerkt?</>, tekst: <p>WordPress, plugins en thema&apos;s. Een openbaar lek wordt snel misbruikt. Gebruik je Wix of Shopify? Dan regelt dat bedrijf de updates van het systeem; vraag dan naar losse apps die je toevoegde.</p> },
          { titel: <>Staat tweestapsverificatie aan?</>, tekst: <p>Voor iedereen die kan inloggen. Met een extra code op je telefoon is een gestolen wachtwoord alleen niet genoeg.</p> },
          { titel: <>Is er elke dag een back-up op een andere plek?</>, tekst: <p>En is terugzetten ooit getest? Dan staat je site na een probleem meestal snel weer online.</p> },
          { titel: <>Klopt de lijst met mensen die toegang hebben?</>, tekst: <p>Elk account is een extra deur. Een oud-medewerker of vorige webbouwer kan eraf.</p> },
          { titel: <>Krijgt de PHP-versie nog updates?</>, tekst: <p>Een versie zonder beveiligingsupdates blijft kwetsbaar, ook als de rest bijgewerkt is.</p> },
        ]} />
        <Bericht onderwerp={<>Is onze website goed beveiligd?</>}>
          <p>Hoi,</p>
          <p>Ik wil graag weten of onze website goed beveiligd is. Kun je deze vijf vragen beantwoorden?</p>
          <p>1) Worden WordPress, plugins en thema&apos;s minstens maandelijks bijgewerkt, en zijn ongebruikte plugins verwijderd?</p>
          <p>2) Staat tweestapsverificatie aan voor alle beheerders?</p>
          <p>3) Is er een dagelijkse back-up op een andere plek, en is terugzetten getest?</p>
          <p>4) Wie heeft er een account, en kunnen oude accounts weg?</p>
          <p>5) Welke PHP-versie draait er, en krijgt die nog beveiligingsupdates?</p>
          <p>Ik heb ook een gratis scan gedaan; de uitslag stuur ik mee. Bedankt!</p>
        </Bericht>
        <p>Beheer je de site zelf, bijvoorbeeld als vrijwilliger van een vereniging? Zet deze vijf dingen dan in je agenda. Wil je het liever laten doen, kijk dan <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</p>

        <h2 id="uitslag">Je uitslag: wat pak je eerst aan?</h2>
        <p>Schrik niet van een lange lijst. Niet elk punt is even belangrijk. Begin bovenaan:</p>
        <table>
          <thead><tr><th>Wat de scan vindt</th><th>Hoe dringend?</th><th>Waarom</th></tr></thead>
          <tbody>
            <tr><td>Geen werkende https, of een verlopen of ongeldig certificaat</td><td>Vandaag</td><td>Bezoekers krijgen een waarschuwing. Zie <Link href="/artikelen/ssl-certificaat-en-https-uitleg">alles over het slotje</Link>.</td></tr>
            <tr><td>Verouderde software met bekende lekken</td><td>Deze week</td><td>Hier zoeken automatische aanvallen naar. Vraag je webbouwer om bij te werken.</td></tr>
            <tr><td>Oude versleuteling (TLS 1.0 of 1.1) of geen doorsturen naar https</td><td>Binnen een maand</td><td>Niet acuut, wel verouderd. Meestal een kleine instelling bij je hostingpartij.</td></tr>
            <tr><td>Ontbrekende beveiligingsinstellingen, SPF of DMARC, of onbeschermde cookies</td><td>Bij het volgende onderhoud</td><td>Extra beschermlagen. Los zijn ze zelden het probleem.</td></tr>
          </tbody>
        </table>
        <Uitslag cijfer="F" tekst={<p><strong>Een F klinkt erger dan het vaak is.</strong> Zonder werkend slotje krijgt een site bij ons altijd een F. Meestal is het één instelling, of een certificaat dat vernieuwd moet worden.</p>} />
        <p>Een paar open punten onderaan de lijst is heel normaal. Ook met een goed cijfer is het slim om je inlog na te lopen, zeker nu <Link href="/artikelen/ai-hackers-website">hackers AI inzetten</Link>.</p>

        <h2 id="hoe-vaak">Hoe vaak moet je je website testen?</h2>
        <Kaartjes items={[
          { icoon: 'update', titel: <>Elke maand</>, tekst: <p>Doe de scan, bijvoorbeeld op de dag van de updates. Certificaten verlopen ook als niemand iets verandert.</p> },
          { icoon: 'server', titel: <>Na elke grote wijziging</>, tekst: <p>Een nieuwe hostingpartij (het bedrijf waar je website draait), een nieuw thema of een nieuwe webbouwer.</p> },
          { icoon: 'persoon', titel: <>Elk jaar</>, tekst: <p>Stel de vijf vragen opnieuw, want mensen, plugins en afspraken veranderen.</p> },
        ]} />
        <p>Wil je dat iemand meekijkt bij wat je niet zelf kunt oplossen? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
  {
    slug: 'website-gehackt-controleren',
    thema: 'gehackt',
    leesOok: ['meest-voorkomende-website-lekken', 'wordpress-website-beveiligen', 'hoe-veilig-is-mijn-website'],
    titel: 'Website gehackt? Zo controleer je het en dit doe je meteen',
    seotitel: 'Website gehackt? Check het zelf en dit doe je nu',
    kort: 'Is mijn website gehackt?',
    omschrijving: 'Website gehackt of twijfel je? Herken de signalen, controleer het zelf in 10 minuten en lees wat je meteen doet. In gewoon Nederlands, zonder vakjargon.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    inhoud: () => (
      <>
        <Opening>Een klant belt: &quot;Als ik op jullie site klik, kom ik bij een casino uit.&quot; Jij opent je site en ziet niets geks. Toch kan die klant gelijk hebben.</Opening>
        <KortAntwoord stappen={[
          <><strong>Noteer</strong> wat je ziet en maak schermafbeeldingen.</>,
          <><strong>Wijzig</strong> je wachtwoorden.</>,
          <><strong>Schakel</strong> je webbouwer of hostingpartij in.</>,
        ]}>
          <p>Een gehackte website herken je meestal aan vreemde doorverwijzingen, een waarschuwing van Google of je browser, pagina&apos;s of gebruikers die je niet kent, of een mail van je hostingpartij. Zie je zo&apos;n signaal? Doe dan dezelfde dag dit:</p>
        </KortAntwoord>
        <p>Vervelend, maar bijna altijd op te lossen. En je hoeft geen techneut te zijn om de eerste stappen zelf te zetten.</p>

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
        <p>Hackers willen meestal niet dat je iets merkt. Ze gebruiken je site liever stilletjes, bijvoorbeeld om spam te versturen of bezoekers weg te lokken. Let daarom op deze acht signalen:</p>
        <Kaartjes items={[
          { icoon: 'doorsturen', titel: <>Je site stuurt door</>, tekst: <p>Bezoekers komen uit bij loterijen, pillen of nepwinkels. Vaak alleen als ze via Google komen.</p> },
          { icoon: 'waarschuwing', titel: <>Google of je browser waarschuwt</>, tekst: <p>Een rood scherm met &quot;Gevaarlijke website&quot;, of &quot;Deze site is mogelijk gehackt&quot; onder je zoekresultaat. De precieze tekst verschilt per browser.</p> },
          { icoon: 'zoeken', titel: <>Vreemde pagina&apos;s in Google</>, tekst: <p>Typ <code>site:jouwdomein.nl</code> in Google. Zie je pagina&apos;s over medicijnen of casino&apos;s die jij nooit maakte?</p> },
          { icoon: 'persoon', titel: <>Een onbekende beheerder</>, tekst: <p>In je CMS (het systeem waarmee je je site beheert, zoals WordPress) staat iemand die je niet kent.</p> },
          { icoon: 'stekker', titel: <>Een onbekende plugin</>, tekst: <p>Een plugin is een uitbreiding van je site. Een vreemde plugin kan een achterdeur zijn: een verborgen ingang om terug te komen.</p> },
          { icoon: 'server', titel: <>Mail van je hostingpartij</>, tekst: <p>Het bedrijf waar je website draait meldt spam, een verdacht bestand of een geblokkeerd account.</p> },
          { icoon: 'update', titel: <>Je site is traag of valt uit</>, tekst: <p>Dat kan veel oorzaken hebben. Komt het samen met een ander signaal, kijk dan goed.</p> },
          { icoon: 'mail', titel: <>Klanten krijgen vreemde mail</>, tekst: <p>Uit jouw naam. Dat kan ook via je mailbox gaan, maar het is reden om alles na te lopen.</p> },
        ]} />

        <h2 id="doorsturen">Waarom stuurt mijn website door naar een vreemde site, terwijl ik niets zie?</h2>
        <p>Omdat een hacker je site twee gezichten kan geven. Google noemt dat <em>cloaking</em>: de site laat iets anders zien, afhankelijk van wie er kijkt (<a href="https://support.google.com/webmasters/answer/9044101?hl=nl" rel="noopener">Google Search Console Help, rapport Beveiligingsproblemen</a>).</p>
        <Vergelijk
          links={{ titel: <>Wat jij ziet</>, tekst: <p>Je typt je webadres in en ziet je gewone site. Niets aan de hand, lijkt het.</p> }}
          rechts={{ titel: <>Wat je klant ziet</>, tekst: <p>Je klant klikt op je zoekresultaat in Google en wordt doorgestuurd naar een vreemde site.</p> }}
          bijschrift={<>Zelfde website, zelfde moment. Alleen de route ernaartoe verschilt.</>}
        />
        <p><strong>Waarom dat belangrijk is:</strong> je raakt bezoekers kwijt zonder dat je het merkt, en Google kan je site als misleidend gaan aanmerken.</p>
        <p><strong>Wat je doet:</strong> zoek je bedrijfsnaam in Google en klik op je eigen zoekresultaat. Doe dat ook in een privévenster en op je telefoon via mobiele data, dus niet via je wifi. Kom je ergens anders uit, dan is je site vrijwel zeker gehackt.</p>

        <h2 id="google-waarschuwing">Google waarschuwt voor malware of een gevaarlijke website: wat betekent dat?</h2>
        <p>Google houdt een lijst bij van sites met malware (kwaadaardige software) of misleiding. Browsers als Chrome, Firefox en Safari gebruiken die lijst en tonen dan een rood scherm.</p>
        <p>De grijze melding &quot;Niet veilig&quot; in de adresbalk is iets anders. Die gaat over het slotje en betekent meestal <strong>niet</strong> dat je gehackt bent. Twijfel je? Lees dan <Link href="/artikelen/melding-website-niet-veilig">wat je doet als je website &quot;niet veilig&quot; meldt</Link>.</p>
        <table>
          <thead>
            <tr><th>Wat je ziet</th><th>Wat het meestal betekent</th><th>Wat je doet</th></tr>
          </thead>
          <tbody>
            <tr><td>&quot;Niet veilig&quot; naast je webadres</td><td>Geen of een verlopen SSL-certificaat (het bestand achter het slotje dat de verbinding versleutelt); je site is waarschijnlijk niet gehackt</td><td>Certificaat laten (her)installeren, zie <Link href="/artikelen/ssl-certificaat-en-https-uitleg">waarom er &quot;niet veilig&quot; bij je website staat</Link></td></tr>
            <tr><td>Rood scherm &quot;Misleidende&quot; of &quot;Gevaarlijke website&quot;</td><td>Google heeft malware of phishing (een nagemaakte pagina om gegevens te stelen) op je site gevonden</td><td>Site laten opschonen en daarna een herbeoordeling aanvragen (zie hieronder)</td></tr>
            <tr><td>&quot;Deze site is mogelijk gehackt&quot; in Google</td><td>Google heeft vreemde inhoud of spam op je site gevonden</td><td>Zelfde aanpak: opschonen, dan herbeoordeling aanvragen</td></tr>
          </tbody>
        </table>
        <p>Wil je weten of je site op de lijst van Google staat? Vul je webadres in bij <a href="https://transparencyreport.google.com/safe-browsing/search" rel="noopener">Google Safe Browsing</a>.</p>

        <h2 id="zelf-controleren">Website gehackt check: wat kun je zelf in 10 minuten controleren?</h2>
        <p>Pak er een kop koffie bij en loop deze zes punten langs:</p>
        <Stappen items={[
          { titel: <>Doe een gratis scan</>, tekst: <p>Een <Scan /> van Hackwijzer laat zien of je slotje in orde is, of er verouderde software zichtbaar is en hoe je beveiligingsinstellingen staan.</p> },
          { titel: <>Zoek je eigen site op</>, tekst: <p>Typ <code>site:jouwdomein.nl</code> in Google en scroll door de resultaten. Let op pagina&apos;s die je niet kent.</p> },
          { titel: <>Vraag het aan Google</>, tekst: <p>Vul je adres in bij Google Safe Browsing, via de link hierboven.</p> },
          { titel: <>Bekijk je gebruikers en plugins</>, tekst: <p>Log in op je CMS. Ken je iets niet? Schrijf het op, maar verwijder het nog niet.</p> },
          { titel: <>Open Google Search Console</>, tekst: <p>Dat is een gratis dienst voor website-eigenaren. Heb je die, kijk dan onder &quot;Beveiliging en handmatige acties&quot; en dan &quot;Beveiligingsproblemen&quot;.</p> },
          { titel: <>Lees je mail terug</>, tekst: <p>Zoek naar berichten van je hostingpartij, ook in je spammap.</p> },
        ]} />
        <div className="notice"><p><strong>Goed om te weten:</strong> een scan van buitenaf ziet wat iedere bezoeker kan zien. Verborgen code diep in je site vind je er niet altijd mee. Vind je niets en twijfel je nog? Laat dan je hostingpartij of webbouwer in de bestanden kijken.</p></div>
        <ScanHalverwege>Begin met stap 1: zie in een minuut hoe jouw site er van buiten voor staat.</ScanHalverwege>

        <h2 id="wat-nu">Website gehackt, en nu? Dit doe je meteen</h2>
        <p>Weet je het zeker, of is het vermoeden sterk? Volg dan deze stappen, liefst dezelfde dag.</p>
        <Stappen items={[
          { titel: <>Blijf rustig en houd een logboek bij</>, tekst: <p>Schrijf op wat je ziet, wanneer en wat je doet. Dat helpt bij het vinden van de oorzaak, bij een aangifte en bij je verzekering (<a href="https://www.ncsc.nl/incidenten-en-herstellen/wat-te-doen-bij-een-cyberincident" rel="noopener">NCSC, wat te doen bij een cyberincident</a>).</p> },
          { titel: <>Haal zelf nog niets weg</>, tekst: <p>Vreemde bestanden zijn ook sporen. Gooi je ze meteen weg, dan is lastiger te zien hoe de hacker binnenkwam. Laat je webbouwer of hostingpartij ze eerst bekijken en daarna verwijderen.</p> },
          { titel: <>Wijzig je wachtwoorden</>, tekst: <p>Van je CMS, hosting, FTP (daarmee gaan bestanden naar je server), database (waar de inhoud van je site in staat) en mail. Doe dat vanaf een computer die zeker schoon is. Zet ook tweestapsverificatie aan: inloggen met een extra code op je telefoon.</p> },
          { titel: <>Schakel hulp in</>, tekst: <p>Je webbouwer of hostingpartij heeft vaak back-ups en weet hoe je een site opschoont. Het bericht hieronder kun je zo sturen.</p> },
          { titel: <>Laat de site opschonen en het gat dichten</>, tekst: <p>Alleen een back-up terugzetten is vaak niet genoeg, want daar zit het oude lek ook in. Laat uitzoeken hoe de hacker binnenkwam, zet een back-up van vóór de hack terug en werk meteen alles bij. Heb je WordPress? Volg dan <Link href="/artikelen/wordpress-gehackt">WordPress stap voor stap opschonen na een hack</Link>.</p> },
          { titel: <>Vraag Google om een nieuwe controle</>, tekst: <p>Kreeg je een waarschuwing? Vraag dan om een herbeoordeling, maar pas als alle problemen op alle pagina&apos;s zijn opgelost. Dat doe je in Search Console bij &quot;Beveiligingsproblemen&quot;. Volgens Google duurt zo&apos;n controle enkele dagen tot enkele weken (<a href="https://support.google.com/webmasters/answer/9044101?hl=nl" rel="noopener">Google Search Console Help</a>).</p> },
        ]} />
        <Bericht onderwerp={<>Mijn website is waarschijnlijk gehackt</>}>
          <p>Hoi,</p>
          <p>Ik denk dat mijn website [jouwdomein.nl] gehackt is. Ik zie: [wat je ziet, sinds wanneer].</p>
          <p>Kun je de site controleren op aangepaste bestanden, onbekende gebruikers en verdachte code, en nagaan hoe de hacker binnenkwam? Welke back-ups zijn er van vóór [datum]?</p>
          <p>Ik heb mijn wachtwoorden al gewijzigd.</p>
        </Bericht>

        <h2 id="melden">Moet ik een gehackte website melden?</h2>
        <p>Soms wel. Zijn er mogelijk persoonsgegevens buitgemaakt, zoals namen, mailadressen of bestellingen? Dan is het een datalek. Dit zijn de regels voor kleine bedrijven (<a href="https://edpb.europa.eu/sme-data-protection-guide/data-breaches_nl" rel="noopener">EDPB, gids voor het mkb over datalekken</a>):</p>
        <ul>
          <li><strong>Risico voor mensen?</strong> Meld het uiterlijk binnen 72 uur nadat je het ontdekte bij de <a href="https://www.autoriteitpersoonsgegevens.nl" rel="noopener">Autoriteit Persoonsgegevens</a>. Lukt dat niet, meld het dan later en leg uit waarom.</li>
          <li><strong>Waarschijnlijk geen risico?</strong> Dan hoef je niet te melden. Leg het wel vast in je eigen administratie.</li>
          <li><strong>Waarschijnlijk een hoog risico?</strong> Bijvoorbeeld bij gelekte wachtwoorden of betaalgegevens. Dan vertel je het ook zonder onnodige vertraging aan de mensen zelf.</li>
        </ul>
        <p>Zo kunnen je klanten hun wachtwoord wijzigen en alert zijn op nepmail. Twijfel je of je moet melden? Vraag het een jurist of privacyadviseur, want dit artikel is geen juridisch advies.</p>

        <h2 id="voorkomen">Hoe voorkom je dat je website opnieuw gehackt wordt?</h2>
        <p>De meeste hacks zijn niet persoonlijk. Programma&apos;s zoeken het hele internet af naar bekende zwakke plekken, zoals een inbreker die in de straat aan elke deurklink voelt. De beste bescherming is daarom saai, maar werkt:</p>
        <Kaartjes items={[
          { icoon: 'update', titel: <>Houd alles bijgewerkt</>, tekst: <p>CMS, plugins en thema&apos;s, liefst automatisch. Een update dicht vaak precies het gat waar die programma&apos;s naar zoeken.</p> },
          { icoon: 'stekker', titel: <>Ruim op</>, tekst: <p>Verwijder plugins en thema&apos;s die je niet gebruikt. Ook als ze uitstaan, kunnen ze een lek bevatten.</p> },
          { icoon: 'slot', titel: <>Maak inloggen lastiger</>, tekst: <p>Unieke wachtwoorden en tweestapsverificatie voor elke beheerder.</p> },
          { icoon: 'server', titel: <>Bewaar back-ups ergens anders</>, tekst: <p>Niet op dezelfde server als je site. Gaat het mis, dan heb je iets om op terug te vallen.</p> },
        ]} />
        <p>Controleer je site ook regelmatig, bijvoorbeeld elke maand. Wat een scan wel en niet ziet, lees je in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe veilig is mijn website?</Link> Hoe je de bekendste gaten dichtzet, staat in <Link href="/artikelen/meest-voorkomende-website-lekken">de meest voorkomende zwakke plekken in websites</Link>. Gehoord over aanvallen met AI? Lees of <Link href="/artikelen/ai-hackers-website">AI-hackers ook jouw website raken</Link>.</p>

        <h2 id="hulp">Wanneer heb je professionele hulp nodig?</h2>
        <p>Schakel een specialist in als:</p>
        <ul>
          <li>de hack na het opschonen terugkomt;</li>
          <li>je een webshop met klantgegevens hebt;</li>
          <li>je niet weet wie je site gebouwd heeft.</li>
        </ul>
        <p>Wat dat kost, lees je in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost voor een kleine ondernemer</Link>. Met één klik kopieer je uit je rapport een bericht voor je webbouwer.</p>
      </>
    ),
  },
  {
    slug: 'ssl-certificaat-en-https-uitleg',
    thema: 'slotje',
    leesOok: ['melding-website-niet-veilig', 'security-headers-uitleg', 'dnssec-en-caa-uitleg'],
    titel: 'SSL, HTTPS en het slotje in gewone taal',
    seotitel: 'SSL-certificaat testen en "Niet veilig" oplossen',
    kort: 'SSL, HTTPS en het slotje',
    omschrijving: 'Wat is een SSL-certificaat, waarom staat er "Niet veilig" bij je website en hoe los je het op? Gratis testen, foutmeldingen en HSTS in gewone taal.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    inhoud: () => (
      <>
        <Opening>Een klant wil bij je bestellen, maar naast je webadres staat ineens &quot;Niet veilig&quot;. De klant klikt weg. Jij hebt niets veranderd. Wat is er aan de hand?</Opening>
        <KortAntwoord stappen={[
          <><strong>Test</strong> je certificaat met een gratis scan.</>,
          <><strong>Vernieuw</strong> het bij je hostingpartij als het verlopen is.</>,
          <><strong>Zet</strong> automatisch verlengen aan.</>,
        ]}>
          <p>Waarschijnlijk is er iets met je SSL-certificaat: het bestand achter het slotje, dat zorgt dat gegevens versleuteld worden verstuurd. Tegenwoordig heet die techniek officieel TLS. Zonder geldig certificaat zet de browser &quot;Niet veilig&quot; bij je site. Dat is meestal snel en gratis op te lossen.</p>
        </KortAntwoord>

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
        <p>Http en https zijn twee manieren om gegevens tussen je bezoeker en je website te versturen. Zie http als een ansichtkaart: iedereen die hem onderweg in handen krijgt, kan meelezen. Https is een dichte envelop.</p>
        <Vergelijk
          links={{ titel: <>Met https</>, tekst: <p>Een meelezer ziet alleen onleesbare tekens. Formulieren, wachtwoorden en bestellingen zijn onderweg beschermd.</p> }}
          rechts={{ titel: <>Met http</>, tekst: <p>Wat je bezoeker invult, gaat leesbaar over het internet. Bijvoorbeeld op openbare wifi kan iemand meekijken.</p> }}
          bijschrift={<>Het verschil zit in één letter: de s van secure, veilig.</>}
        />
        <p>Verwerk je persoonsgegevens, zoals namen en mailadressen? Dan hoort versleuteling bij de basis die je op orde moet hebben. Meer daarover in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</p>
        <div className="notice"><p><strong>Goed om te weten:</strong> https beschermt het transport, niet de website zelf. Een site met een keurig slotje kan nog steeds verouderde plugins hebben of gehackt zijn. Het slotje is een begin, geen eindcijfer.</p></div>

        <h2 id="hoe-werkt">Hoe werkt https, in het kort?</h2>
        <p>Als iemand je site opent, laat je server een certificaat zien. Dat is een soort digitaal paspoort, uitgegeven door een erkende partij zoals Let&apos;s Encrypt. De browser controleert drie dingen:</p>
        <Stappen items={[
          { titel: <>Is het nog geldig?</>, tekst: <p>Elk certificaat heeft een einddatum.</p> },
          { titel: <>Hoort het bij dit adres?</>, tekst: <p>Een certificaat voor jouwdomein.nl geldt niet vanzelf voor www.jouwdomein.nl of shop.jouwdomein.nl.</p> },
          { titel: <>Komt het van een partij die de browser vertrouwt?</>, tekst: <p>Een zelfgemaakt certificaat wordt geweigerd.</p> },
        ]} />
        <p>Klopt alles, dan gaat het gesprek versleuteld verder. Klopt één van de drie niet, dan krijgt je bezoeker een waarschuwing.</p>

        <h2 id="niet-veilig">Waarom staat er &quot;Niet veilig&quot; bij mijn website?</h2>
        <p>Bijna altijd is het één van deze vijf dingen:</p>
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
        <p>Weet je niet zeker welke waarschuwing je bezoekers zien, of zie je hem zelf niet? Kijk dan bij <Link href="/artikelen/melding-website-niet-veilig">de vier meldingen in Chrome en Safari</Link>.</p>
        <p>Zie je een rood scherm met &quot;Gevaarlijke website&quot;? Dat gaat niet over het slotje: dan heeft Google iets verdachts op je site gevonden. Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="testen">Hoe test je gratis of je SSL-certificaat goed is?</h2>
        <p>Dat kan op drie manieren, van snel naar grondig:</p>
        <Stappen items={[
          { titel: <>Klik op het slotje in je browser</>, tekst: <p>Of op het pictogram links van het adres. Via &quot;Certificaat&quot; zie je tot wanneer het geldig is.</p> },
          { titel: <>Doe een gratis scan</>, tekst: <p>De <Scan /> kijkt ook of bezoekers naar https worden doorgestuurd, of het certificaat bij je adres hoort en of je server nog oude versleuteling toestaat.</p> },
          { titel: <>Test ook je mail en andere standaarden</>, tekst: <p>Met <a href="https://internet.nl/" rel="noopener">Internet.nl</a>, een initiatief van de internetgemeenschap en de Nederlandse overheid.</p> },
        ]} />
        <p>Alleen kijken of het slotje er staat, is niet genoeg. Het waarschuwt je niet vooraf als je certificaat bijna verloopt.</p>
        <ScanHalverwege>Benieuwd of jouw slotje goed staat, en hoe lang nog?</ScanHalverwege>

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
        <Stappen items={[
          { titel: <>Zoek de instelling</>, tekst: <p>Log in bij je hostingpartij en zoek naar &quot;SSL&quot;, &quot;certificaat&quot; of &quot;Let&apos;s Encrypt&quot;.</p> },
          { titel: <>Vernieuw het certificaat</>, tekst: <p>Of zet het opnieuw aan. Bij de meeste partijen duurt dat een paar minuten.</p> },
          { titel: <>Zet automatisch verlengen aan</>, tekst: <p>Controleer daarna met een <Scan /> of alles weer in orde is.</p> },
        ]} />
        <p>Lukt het niet, of laat je het liever doen? Stuur dan dit bericht:</p>
        <Bericht onderwerp={<>Probleem met mijn SSL-certificaat</>}>
          <p>Hoi,</p>
          <p>Het SSL-certificaat van [jouwdomein.nl] is verlopen of geeft een foutmelding.</p>
          <p>Kunnen jullie een geldig certificaat plaatsen dat zowel jouwdomein.nl als www.jouwdomein.nl dekt, automatisch verlengen aanzetten en alle bezoekers van http naar https doorsturen?</p>
          <p>Graag hoor ik wanneer het geregeld is.</p>
        </Bericht>

        <h2 id="gratis">Is een gratis SSL-certificaat veilig genoeg?</h2>
        <p>Ja. Een gratis certificaat van Let&apos;s Encrypt versleutelt even sterk als een betaald certificaat. Betaalde certificaten controleren soms extra wie je bedrijf is, maar browsers laten dat verschil al jaren niet meer zien.</p>
        <p>Wel moet <strong>automatisch verlengen</strong> aanstaan, want certificaten worden steeds korter geldig. Bij <a href="https://letsencrypt.org/2025/12/02/from-90-to-45.html" rel="noopener">Let&apos;s Encrypt</a> gaat dat zo:</p>
        <ul>
          <li><strong>Nu:</strong> standaard 90 dagen.</li>
          <li><strong>Vanaf 10 februari 2027:</strong> 64 dagen.</li>
          <li><strong>Vanaf 16 februari 2028:</strong> 45 dagen.</li>
        </ul>
        <p>Wie dat met de hand doet, vergeet het vroeg of laat. Let&apos;s Encrypt noemt automatisch vernieuwen daarom <a href="https://letsencrypt.org/docs/cert-lifetimes/" rel="noopener">absoluut noodzakelijk</a>. Vraag je hostingpartij of het bij jou aanstaat.</p>

        <h2 id="hsts">Wat is HSTS en moet ik het instellen?</h2>
        <p>HSTS is een instructie van je website aan de browser: &quot;kom hier voortaan alleen nog via https binnen&quot;. De browser onthoudt dat. Na het eerste bezoek is het voor een aanvaller dan veel moeilijker om je bezoeker naar de onbeveiligde versie te lokken, bijvoorbeeld op openbare wifi.</p>
        <p>Het is één regel die je webbouwer of hostingpartij toevoegt: <code>Strict-Transport-Security: max-age=31536000</code>. Let op twee dingen:</p>
        <ul>
          <li><strong>Zet het pas aan als je hele site via https werkt.</strong> De browser onthoudt het namelijk een jaar.</li>
          <li><strong>Voeg <code>includeSubDomains</code> alleen toe als ook al je subdomeinen via https werken</strong>, zoals mail.jouwdomein.nl of shop.jouwdomein.nl.</li>
        </ul>
        <p><a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a>, een bekende open community voor webbeveiliging, raadt uiteindelijk twee jaar met subdomeinen aan. Begin gerust voorzichtig. De andere instellingen die je browser strenger maken, staan in <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link>; de rest van de basis in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>

        <h2 id="oude-versleuteling">Wat is oude versleuteling (TLS 1.0 en 1.1)?</h2>
        <p>Versleuteling heeft versies, net als software. TLS 1.0 en 1.1 zijn zo oud dat ze bekende zwaktes hebben. Ze zijn in maart 2021 officieel afgeschreven in <a href="https://datatracker.ietf.org/doc/html/rfc8996" rel="noopener">RFC 8996</a>, en moderne browsers gebruiken ze niet meer.</p>
        <p>Staat je server ze nog toe, dan kan een aanvaller in sommige gevallen proberen een zwakke verbinding af te dwingen. Het is ook een teken dat de instellingen al lang niet zijn nagekeken.</p>
        <Uitslag cijfer="C" tekst={<p><strong>Met oude versleuteling krijg je bij ons hooguit een C.</strong> De oplossing: vraag je hostingpartij om alleen TLS 1.2 en 1.3 toe te staan.</p>} />
        <p>Met een CAA-record leg je ook nog vast wie er certificaten voor jouw domein mag uitgeven; zie <Link href="/artikelen/dnssec-en-caa-uitleg">DNSSEC en CAA in gewone taal</Link>. Waar we nog meer op letten, staat op <Link href="/scanner">hoe we scannen</Link>.</p>
      </>
    ),
  },
  {
    slug: 'meest-voorkomende-website-lekken',
    thema: 'lekken',
    leesOok: ['wordpress-website-beveiligen', 'security-headers-uitleg', 'website-gehackt-controleren'],
    titel: 'De 5 meest voorkomende zwakke plekken in websites',
    seotitel: 'De 5 meest voorkomende website-lekken',
    kort: 'De 5 meest voorkomende zwakke plekken',
    omschrijving: 'Verouderde plugins, ontbrekende security headers en meer: de vijf zwakke plekken die het vaakst misgaan, met per punt wat je doet. In gewone taal.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    inhoud: () => (
      <>
        <Opening>Je sluit elke avond de winkeldeur af. Maar wanneer keek je voor het laatst of je website op slot zit? Vaak staat er ergens al maanden een deur open, zonder dat je het weet.</Opening>
        <KortAntwoord stappen={[
          <><strong>Werk alles bij</strong> en gooi weg wat je niet gebruikt.</>,
          <><strong>Gebruik unieke wachtwoorden</strong> met een extra code op je telefoon.</>,
          <><strong>Doe een gratis scan</strong> en stuur de uitslag naar je webbouwer.</>,
        ]}>
          <p>De meeste websites worden niet gehackt met slimme trucs, maar via vijf bekende zwakke plekken. Bijna allemaal zijn ze snel op te lossen, vaak zonder kosten. Begin hiermee:</p>
        </KortAntwoord>
        <Kaartjes items={[
          { icoon: 'update', titel: <>1. Verouderde software</>, tekst: <p>Oude plugins, thema&apos;s en PHP met bekende lekken.</p> },
          { icoon: 'persoon', titel: <>2. Zwakke wachtwoorden</>, tekst: <p>Of hetzelfde wachtwoord op meerdere plekken.</p> },
          { icoon: 'slot', titel: <>3. Een slotje dat niet klopt</>, tekst: <p>Een verlopen certificaat of oude versleuteling.</p> },
          { icoon: 'schild', titel: <>4. Ontbrekende instellingen</>, tekst: <p>Je site vertelt de browser niet hoe streng hij moet zijn.</p> },
          { icoon: 'server', titel: <>5. Te veel vertellen</>, tekst: <p>Je server verraadt welke software en versie je gebruikt.</p> },
        ]} />
        <p>Veel websites hebben nog iets te verbeteren. Toen het CBS in 2020 de websites van zo&apos;n 12.000 Nederlandse bedrijven liet testen op moderne standaarden, scoorden die <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2022/veiligheid-van-websites-van-bedrijven-2020/4-conclusies" rel="noopener">gemiddeld ongeveer 60 procent</a>.</p>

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
        <p>Software zoals WordPress, plugins, thema&apos;s en PHP (de programmeertaal waarin veel sites draaien) krijgt regelmatig updates. Een deel daarvan dicht een lek.</p>
        <p>Het komt vaak voor: bij <Link href="/artikelen/onderzoek-veiligheid-websites-kleine-ondernemers#misgaat">20 procent van 300 kleine websites</Link> zagen we van buitenaf al verouderde software.</p>
        <p>Zodra zo&apos;n update uitkomt, weet iedereen waar het lek zit. Programma&apos;s zoeken daarna het hele internet af naar sites die nog niet zijn bijgewerkt. Je hoeft dus geen doelwit te zijn: je site staat toevallig nog open.</p>
        <p>Dat gaat snel. Beveiligingsbedrijf Patchstack telde in <a href="https://patchstack.com/whitepaper/state-of-wordpress-security-in-2026/" rel="noopener">zijn rapport over 2025</a> 11.334 nieuwe lekken rond WordPress, waarvan 91 procent in plugins. Ongeveer de helft van de ernstige lekken werd binnen 24 uur al misbruikt.</p>
        <p><strong>Wat kun je nu doen?</strong></p>
        <ul>
          <li><strong>Automatisch bijwerken:</strong> zet dit aan voor je CMS (het systeem waarmee je de site beheert), plugins en thema&apos;s.</li>
          <li><strong>Opruimen:</strong> verwijder wat je niet gebruikt. Uitzetten is niet genoeg, want de bestanden staan dan nog op de server.</li>
          <li><strong>Vervangen:</strong> kies een andere plugin als er al lang geen update meer komt.</li>
          <li><strong>PHP:</strong> vraag je hostingpartij om versie 8.3 of nieuwer. PHP 8.2 krijgt beveiligingsupdates tot en met 31 december 2026. Oudere versies krijgen ze al langer niet meer.</li>
        </ul>

        <h2 id="wordpress-controleren">Hoe controleer je je WordPress-site op kwetsbaarheden?</h2>
        <p>Een eerste check doe je zelf, ook als je geen programmeur bent:</p>
        <Stappen items={[
          { titel: <>Kijk in je dashboard bij &quot;Updates&quot;</>, tekst: <p>Staat daar iets open? Dan is dat je eerste klus.</p> },
          { titel: <>Loop je plugins na</>, tekst: <p>Gebruik je ze allemaal? In de WordPress-pluginbibliotheek zie je wanneer een plugin voor het laatst is bijgewerkt.</p> },
          { titel: <>Kijk wie er beheerder is</>, tekst: <p>Het account van een vorige webbouwer of stagiair kun je beter verwijderen.</p> },
          { titel: <>Doe een gratis scan</>, tekst: <p>Een <Scan /> ziet van buitenaf of je WordPress- en PHP-versie verouderd zijn, als je site die versie laat zien.</p> },
        ]} />
        <Uitslag cijfer="D" tekst={<p><strong>Met zichtbaar verouderde software krijg je bij ons hooguit een D</strong>, omdat dit de meest gebruikte ingang is.</p>} />
        <p>Welke plugins je precies gebruikt, ziet de gratis scan niet. Dat valt onder de volledige check van Hackwijzer, die binnenkort start en alleen draait nadat je hebt laten zien dat de site van jou is.</p>
        <p>Alle stappen staan in <Link href="/artikelen/wordpress-website-beveiligen">WordPress-website beveiligen in 10 stappen</Link>. Vermoed je dat er al iets mis is? Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="wachtwoorden">2. Waarom zijn zwakke wachtwoorden nog steeds een probleem?</h2>
        <p>Stel: je gebruikt voor je webshop hetzelfde wachtwoord als voor een oud forum. Dat forum wordt gehackt. Dan proberen criminelen datzelfde wachtwoord ook op andere inlogpagina&apos;s. Ook iets als &quot;Welkom2026&quot; is zo geraden.</p>
        <p><strong>Wat kun je nu doen?</strong></p>
        <ul>
          <li>Laat een wachtwoordmanager voor elk account een uniek wachtwoord maken.</li>
          <li>Zet tweestapsverificatie aan (een extra code op je telefoon) voor je CMS, je hostingaccount en je domeinregistratie.</li>
          <li>Kijk op <a href="https://haveibeenpwned.com/" rel="noopener">haveibeenpwned.com</a> of je mailadres in een bekend datalek zit.</li>
        </ul>
        <ScanHalverwege>Benieuwd welke van de vijf op jouw site spelen? De scan laat zien wat er van buiten zichtbaar is.</ScanHalverwege>

        <h2 id="slotje">3. Wat als het slotje niet goed staat?</h2>
        <p>Het slotje betekent dat gegevens versleuteld worden verstuurd, via https. Daar is een certificaat voor nodig: een digitaal bewijs dat bij jouw adres hoort.</p>
        <p>Zonder goed certificaat kan iemand meelezen wat bezoekers invullen, en zet de browser &quot;Niet veilig&quot; bij je site. Ook een site die nog oude versleuteling (TLS 1.0 of 1.1) toestaat, is zwakker dan nodig.</p>
        <p><strong>Wat kun je nu doen?</strong> Zorg voor een geldig certificaat dat automatisch verlengt, stuur alle bezoekers door naar https en laat oude versleuteling uitzetten. Hoe dat gaat, lees je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje in gewone taal</Link>.</p>

        <h2 id="headers">4. Wat zijn security headers, simpel uitgelegd?</h2>
        <p>Security headers zijn huisregels die je server bij elke pagina meestuurt naar de browser. Bijvoorbeeld: &quot;laat deze site niet verstopt in een andere site laden&quot;. Je bezoeker ziet ze niet.</p>
        <Vergelijk
          links={{ titel: <>Met de juiste headers</>, tekst: <p>De browser laadt je site niet binnen een andere site. Met een goede gastenlijst (zie hieronder) weigert hij ook vreemde code.</p> }}
          rechts={{ titel: <>Zonder headers</>, tekst: <p>Iemand kan je site onzichtbaar in een andere pagina laden en een nepknop eroverheen leggen.</p> }}
          bijschrift={<>Ze kosten niets, maar staan op veel kleine sites niet aan omdat ze niet standaard meekomen.</>}
        />
        <p>Met een <Scan /> zie je per header of hij aanstaat. Voor de meeste is het één regel in de serverinstellingen. Welke waarden je gebruikt en hoe je ze aanzet, lees je in <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link>.</p>

        <h2 id="csp">Wat is een Content Security Policy?</h2>
        <p>De Content Security Policy (CSP) is de krachtigste header, maar ook de lastigste. Zie hem als een gastenlijst: alleen scripts, lettertypes en plaatjes van plekken op de lijst mogen naar binnen. De rest weigert de browser, ook als die via een gehackte plugin komt.</p>
        <p>Elke site laadt andere dingen, zoals een chatvenster, statistieken of een kaart. Is de lijst te streng, dan werkt een deel van je site niet meer. Laat je webbouwer hem daarom eerst in de stand &quot;alleen melden&quot; zetten, <code>Content-Security-Policy-Report-Only</code>, en pas daarna echt aan.</p>

        <h2 id="software-zichtbaar">5. Hoe zien hackers welke software mijn website gebruikt?</h2>
        <p>Vaak vertelt je site het gewoon zelf. Veel servers sturen standaard regels mee zoals <code>Server: Apache/2.4.41</code> of <code>X-Powered-By: PHP/7.4</code>. Ook de WordPress-versie staat vaak in de broncode van een pagina.</p>
        <p>Dat is als een bordje op je voordeur met het merk en bouwjaar van je slot. Wie weet welk slot verouderd is, weet ook welke sleutel past.</p>
        <p><strong>Wat kun je nu doen?</strong> Laat je hostingpartij of webbouwer de versienummers verbergen. Dat raadt ook <a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a> aan, een open community voor webbeveiliging. Belangrijker nog: houd de software bijgewerkt. Dan maakt het minder uit wat er zichtbaar is.</p>

        <h2 id="zonder-kennis">Website beveiligen zonder technische kennis</h2>
        <p>Je hoeft dit niet allemaal zelf te kunnen. Doe een <Scan />, kijk wat rood of oranje is en stuur de link naar je webbouwer of hostingpartij met dit bericht:</p>
        <Bericht onderwerp={<>Beveiliging van mijn website</>}>
          <p>Hoi,</p>
          <p>Ik heb [jouwdomein.nl] laten scannen op beveiliging. Dit is het rapport: [link]. Kun je de punten oplossen?</p>
          <p>Ik wil in elk geval dat CMS, plugins, thema&apos;s en PHP bijgewerkt zijn en automatisch bijwerken, dat ongebruikte plugins weg zijn, dat de security headers aanstaan en dat de server geen versienummers meer laat zien.</p>
          <p>Laat je me vooraf weten hoeveel tijd dat kost?</p>
        </Bericht>
        <p>Scan daarna opnieuw om te zien of je cijfer omhoog is gegaan. De binnenkant check je met <Link href="/artikelen/hoe-veilig-is-mijn-website">vijf vragen aan je webbouwer</Link>. Wat professionele hulp kost, lees je in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat het kost om je website te beveiligen</Link>.</p>
      </>
    ),
  },
  {
    slug: 'kosten-website-beveiligen-mkb',
    thema: 'kosten',
    leesOok: ['hoe-veilig-is-mijn-website', 'meest-voorkomende-website-lekken', 'onderzoek-veiligheid-websites-kleine-ondernemers'],
    titel: 'Wat kost website-beveiliging? Van gratis scan tot pentest',
    seotitel: 'Wat kost een pentest of website-beveiliging?',
    kort: 'Wat kost website-beveiliging?',
    omschrijving: 'Wat kost een pentest, en heb je die als kleine ondernemer nodig? Eerlijk overzicht van gratis scan tot ethische hacker, met prijzen en een checklist.',
    bijgewerkt: '27 december 2026',
    iso: '2026-12-27',
    inhoud: () => (
      <>
        <Opening>Je krijgt een offerte voor een &quot;beveiligingstest&quot; van een paar duizend euro. Is dat normaal? En heb je zoiets als kapper, bakker of sportclub eigenlijk wel nodig?</Opening>
        <KortAntwoord stappen={[
          <><strong>Begin gratis:</strong> doe een scan en zet updates en back-ups aan.</>,
          <><strong>Laat de basis regelen</strong> door je webbouwer als je er zelf niet uitkomt.</>,
          <><strong>Denk pas aan een pentest</strong> bij klantaccounts, gevoelige gegevens of eigen software.</>,
        ]}>
          <p>Meestal niet. De basis van website-beveiliging kost een kleine ondernemer weinig tot niets. Een pentest, waarbij een ethische hacker met jouw toestemming probeert in te breken, kost vanaf ongeveer € 1.000. Een grondige test van een webshop of klantportaal kost € 4.000 tot € 12.000 zonder btw.</p>
        </KortAntwoord>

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
        <p>Er zijn grofweg vier niveaus. De meeste kleine websites zijn met de eerste twee al goed geholpen.</p>
        <table>
          <thead><tr><th>Niveau</th><th>Wat het is</th><th>Wat het kost (stand: december 2026)</th></tr></thead>
          <tbody>
            <tr><td><strong>Zelf checken</strong></td><td>Een scan van buitenaf: het slotje, serverinstellingen, verouderde software en je mailinstellingen.</td><td>Gratis, bijvoorbeeld met de <Scan /> van Hackwijzer of de test van Internet.nl</td></tr>
            <tr><td><strong>De basis laten regelen</strong></td><td>Je webbouwer of hostingpartij zet automatische updates, back-ups en tweestapsverificatie aan en lost de punten uit de scan op.</td><td>Vaak al in je onderhoudscontract, anders een paar uur werk tegen het uurtarief van je webbouwer</td></tr>
            <tr><td><strong>Een diepere check of bewaking</strong></td><td>Er wordt verder gekeken dan de buitenkant, of je site wordt regelmatig opnieuw gecontroleerd zodat je een seintje krijgt als er iets verandert.</td><td>Verschilt sterk per aanbieder</td></tr>
            <tr><td><strong>Pentest door een ethische hacker</strong></td><td>Een specialist probeert met schriftelijke toestemming echt binnen te komen, ook achter de inlogpagina en in de code.</td><td>Vanaf ongeveer € 1.000 voor een kleine test; een grondige test van een webapplicatie € 4.000 tot € 12.000 zonder btw</td></tr>
          </tbody>
        </table>
        <p>De bedragen zijn een indicatie op basis van Nederlandse aanbieders en vergelijkingssites (bronnen hieronder). Wat jij betaalt, hangt af van de grootte van je site, de aanbieder en wat er precies getest wordt.</p>

        <h2 id="pentest-kosten">Wat kost een pentest?</h2>
        <p>Een pentest (kort voor penetratietest) is handwerk. Een specialist bekijkt je site zoals een aanvaller dat zou doen en schrijft er een rapport over. Je betaalt dus vooral voor tijd en ervaring.</p>
        <Kaartjes items={[
          { icoon: 'euro', titel: <>Kleine test: rond € 1.000</>, tekst: <p>Duurt ongeveer een dag, volgens de <a href="https://www.kvk.nl/veilig-zakendoen/zo-houdt-een-pentest-je-bedrijf-veilig/" rel="noopener">KVK</a>. Uitgebreidere tests kunnen oplopen tot duizenden of tienduizenden euro&apos;s.</p> },
          { icoon: 'persoon', titel: <>Uurtarief: € 125 tot € 250</>, tekst: <p>Of € 1.000 tot € 2.000 per dag, zonder btw. Dat noemt <a href="https://ibgids.nl/blog/wat-kost-een-penetratietest-prijzen-en-doorlooptijd" rel="noopener">IBgids</a> in augustus 2026.</p> },
          { icoon: 'code', titel: <>Webshop of portaal: € 4.000 tot € 12.000</>, tekst: <p>IBgids noemt € 6.000 tot € 12.000. <a href="https://grckompas.nl/beste-pentestbedrijven-nederland/" rel="noopener">GRC Kompas</a> noemt € 4.000 tot € 7.500 voor een test van buitenaf, zonder voorkennis. Alles zonder btw.</p> },
          { icoon: 'update', titel: <>Hertest: € 1.500 tot € 3.000</>, tekst: <p>Om te controleren of alles echt is opgelost, zonder btw (GRC Kompas). Vraag of dit bij de prijs in zit.</p> },
        ]} />
        <p>Reken van eerste gesprek tot rapport op 2 tot 4 weken, aldus IBgids.</p>
        <div className="notice"><p><strong>Goed om te weten:</strong> een &quot;pentest&quot; voor een paar honderd euro? Vraag dan door. Volgens IBgids bestaat een volwaardige handmatige pentest niet voor dat geld. Vaak is het een geautomatiseerde scan. Daar is niets mis mee, zolang het zo heet en je er niet te veel voor betaalt.</p></div>

        <h2 id="scan-of-pentest">Wat is het verschil tussen een scan en een pentest?</h2>
        <p>Vergelijk het met je huis. Een scan loopt langs de buitenkant en kijkt of de ramen dicht zijn. Bij een pentest probeert iemand met jouw toestemming echt binnen te komen.</p>
        <Kaartjes items={[
          { icoon: 'zoeken', titel: <>Scan</>, tekst: <p>Een programma loopt snel een vaste lijst na: certificaat, instellingen, verouderde software. De gratis scan van Hackwijzer kijkt alleen naar de buitenkant en breekt nergens in.</p> },
          { icoon: 'persoon', titel: <>Pentest</>, tekst: <p>Een mens combineert kleine fouten tot een groter probleem en kijkt ook achter de inlogpagina. Kan een klant bijvoorbeeld de bestellingen van een ander zien?</p> },
        ]} />
        <p>Veel hacks bij kleine sites komen binnen via bekende zwakke plekken. Een deel daarvan vind je al met een scan. Het is zonde om duizenden euro&apos;s uit te geven als dat nog niet op orde is. Welke plekken dat zijn, lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de meest voorkomende zwakke plekken in websites</Link>.</p>

        <h2 id="pentest-nodig">Heb ik als kleine ondernemer een pentest nodig?</h2>
        <p>Meestal niet, of in elk geval niet als eerste stap. Kijk wat bij jouw site past:</p>
        <Kaartjes items={[
          { icoon: 'persoon', titel: <>Site zonder inlog of betalingen</>, tekst: <p>Van een zzp&apos;er, vereniging of hobby. Een gratis scan, automatische updates en back-ups zijn meestal genoeg.</p> },
          { icoon: 'mail', titel: <>Site met formulier</>, tekst: <p>Je verwerkt namen en mailadressen. Zorg dat de basis op orde is en dat iemand verantwoordelijk is voor updates.</p> },
          { icoon: 'euro', titel: <>Webshop of klantaccounts</>, tekst: <p>Laat ook plugins en de inlogpagina controleren en de site regelmatig bewaken. Een pentest kan zinvol zijn bij eigen software of veel bestellingen.</p> },
          { icoon: 'schild', titel: <>Gevoelige gegevens</>, tekst: <p>Zoals medische of financiële informatie, of een klant die erom vraagt. Dan past een pentest, bijvoorbeeld eens per jaar.</p> },
        ]} />
        <p>Hoe groot is de kans dat het misgaat? Volgens het <a href="https://www.cbs.nl/nl-nl/nieuws/2026/22/minder-bedrijven-met-cyberincident-vooral-grote-bedrijven-weerbaarder" rel="noopener">CBS</a> had in 2024 1 procent van de kleine bedrijven (2 tot 10 werkzame personen) een cyberincident door een aanval van buitenaf dat geld kostte. Nog eens 2 procent had een incident zonder kosten.</p>
        <p>Klein dus, maar niet nul. Daarom is een goedkope basis voor iedereen verstandig, en een dure pentest alleen voor wie veel te verliezen heeft.</p>
        <ScanHalverwege>Begin bij het gratis niveau: zie in een minuut wat er op jouw site beter kan.</ScanHalverwege>

        <h2 id="gratis-zelf">Wat kun je gratis zelf doen?</h2>
        <p>Best veel. Dit kost vooral wat aandacht. De basis komt uit <a href="https://www.ncsc.nl/beginnen-met-cybersecurity" rel="noopener">beginnen met cybersecurity</a> van het Nationaal Cyber Security Centrum (NCSC):</p>
        <Stappen items={[
          { titel: <>Zet automatische updates aan</>, tekst: <p>Voor je CMS (het systeem waarmee je de site beheert, zoals WordPress), plugins en thema&apos;s.</p> },
          { titel: <>Maak back-ups volgens 3-2-1</>, tekst: <p>Drie kopieën, op twee soorten opslag, waarvan één op een andere plek. Gaat er iets mis, dan zet je een schone versie terug.</p> },
          { titel: <>Maak inloggen lastiger</>, tekst: <p>Unieke wachtwoorden uit een wachtwoordmanager, plus een extra code op je telefoon.</p> },
          { titel: <>Scan je site</>, tekst: <p>Hoe je de uitslag leest, staat in <Link href="/artikelen/hoe-veilig-is-mijn-website">hoe je test of je website veilig is</Link>. Ook <a href="https://internet.nl/" rel="noopener">Internet.nl</a> test gratis of je site en mail moderne standaarden gebruiken.</p> },
          { titel: <>Bekijk je hele bedrijf</>, tekst: <p>De <a href="https://tools.ncsc.nl/cyberveilig-check/" rel="noopener">Cyberveilig Check voor mkb en zzp</a> laat in ongeveer vijf minuten zien wat je vandaag nog kunt doen.</p> },
        ]} />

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
            <tr><td>Elke maand een controle</td><td>Een certificaat verloopt of een instelling verdwijnt zonder dat je het merkt. Verouderde plugins zie je in het beheer van je site</td><td>Jij, met een <Scan /> (<Link href="/scanner">zo werkt onze scanner</Link>)</td></tr>
          </tbody>
        </table>
        <p>Meer over het slotje en https lees je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">waarom er &quot;niet veilig&quot; bij je website staat</Link>.</p>

        <h2 id="hoe-vaak">Hoe vaak moet je je website laten controleren?</h2>
        <p>Voor de meeste kleine sites is één keer per maand een goede gewoonte, plus na elke grote wijziging. Denk aan een nieuw thema, een nieuwe plugin of een verhuizing naar een andere hostingpartij.</p>
        <p>Er komen steeds nieuwe lekken bij, en een certificaat kan zonder waarschuwing verlopen. Een pentest is veel minder vaak nodig: wie er een laat doen, kiest vaak voor eens per jaar.</p>

        <h2 id="wie-helpt">Wie kan mijn website veilig maken?</h2>
        <p>Begin bij je eigen webbouwer of hostingpartij. Die hebben toegang, kennen je site en kunnen de meeste punten snel oplossen. Stuur bijvoorbeeld dit:</p>
        <Bericht onderwerp={<>Beveiliging van mijn website op orde</>}>
          <p>Hoi,</p>
          <p>Ik heb mijn website [jouwdomein.nl] laten scannen en wil de beveiliging op orde hebben.</p>
          <p>Kun je nagaan of automatische updates, back-ups buiten de server en tweestapsverificatie voor alle beheerders aanstaan, en de punten uit het rapport oplossen?</p>
          <p>Laat je me vooraf weten hoeveel tijd dat kost?</p>
        </Bericht>
        <p>Wil je een grondige test door een ethische hacker of pentestbedrijf? Let dan hierop:</p>
        <ul>
          <li><strong>Schriftelijke afspraken</strong> over wat er getest wordt en wanneer. Een betrouwbare partij begint nooit zonder jouw toestemming.</li>
          <li><strong>Een vaste prijs</strong> of een duidelijk aantal dagen.</li>
          <li><strong>Een begrijpelijk rapport</strong>, met per probleem hoe ernstig het is en wat er moet gebeuren.</li>
          <li><strong>Wie het oplost.</strong> Een pentester vindt problemen, maar oplossen blijft meestal werk voor je webbouwer.</li>
        </ul>

        <h2 id="aansprakelijk">Ben ik aansprakelijk als mijn website gehackt wordt?</h2>
        <p>Dat hangt van de situatie af. Wel ben jij verantwoordelijk voor de gegevens die je via je website verzamelt, ook als je webbouwer het technische werk doet.</p>
        <p>Verwerk je persoonsgegevens, bijvoorbeeld via een contactformulier? Dan vraagt artikel 32 van de AVG om &quot;passende technische en organisatorische maatregelen&quot;. Een kleine vereniging hoeft dus niet hetzelfde te doen als een ziekenhuis. De checklist hierboven is een redelijk vertrekpunt.</p>
        <p>Lekken er persoonsgegevens, dan meld je dat in principe uiterlijk binnen 72 uur bij de Autoriteit Persoonsgegevens, tenzij er waarschijnlijk geen risico is voor de mensen om wie het gaat (<a href="https://edpb.europa.eu/sme-data-protection-guide/data-breaches_nl" rel="noopener">mkb-gids van de EDPB</a>, de Europese privacytoezichthouders).</p>
        <p>Is het risico hoog, dan vertel je het ook aan de mensen zelf. Kun je laten zien dat je de basis op orde had, dan sta je sterker.</p>
        <p>Dit is geen juridisch advies: vraag het bij twijfel na bij een jurist. Wat je doet als het al mis is, lees je in <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is</Link>.</p>

        <h2 id="hackwijzer">Wat biedt Hackwijzer?</h2>
        <p>De <Scan /> is gratis en zonder account. Je krijgt binnen een minuut een cijfer van A tot F, met uitleg per punt.</p>
        <p>Binnenkort komt daar een volledige check bij van € 39,95 eenmalig. Die kijkt ook achter de voordeur, zoals naar bekende lekken in je plugins en bestanden die per ongeluk openstaan.</p>
        <p>Na je gratis scan kun je je er alvast voor aanmelden. Dat kan ook voor bewaking (€ 89 per jaar, of € 9 per maand na een volledige check). Vragen? <Link href="/contact">Laat het ons weten</Link>.</p>
      </>
    ),
  },
  {
    slug: 'wordpress-website-beveiligen',
    thema: 'wordpress',
    leesOok: ['meest-voorkomende-website-lekken', 'website-gehackt-controleren', 'kosten-website-beveiligen-mkb'],
    titel: 'WordPress-website beveiligen: 10 stappen in gewone taal',
    seotitel: 'WordPress-website beveiligen in 10 stappen',
    kort: 'WordPress beveiligen',
    omschrijving: 'Zo beveilig je je WordPress-website: updates, plugins, wachtwoorden, back-ups en meer. Tien stappen in gewone taal, met een bericht voor je webbouwer.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <Opening>Je logt na maanden weer eens in op je WordPress-site. Bovenaan staat een rood bolletje: 14 updates beschikbaar. Klinkt bekend? Dan is dit een goed moment om je site in tien stappen op slot te zetten.</Opening>
        <KortAntwoord stappen={[
          <><strong>Laat alles automatisch bijwerken</strong> en verwijder plugins die je niet gebruikt.</>,
          <><strong>Zet tweestapsverificatie aan</strong> voor elke beheerder.</>,
          <><strong>Bewaar een back-up</strong> op een andere plek dan je site.</>,
        ]}>
          <p>Een WordPress-site beveilig je vooral met onderhoud. Dure beveiligingssoftware is meestal niet het eerste wat je nodig hebt. De drie belangrijkste stappen:</p>
        </KortAntwoord>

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
        <p>Omdat er zoveel van zijn, en omdat ze op elkaar lijken. Vindt iemand een lek in een populaire plugin, dan kan een programma in korte tijd duizenden sites met die plugin opzoeken. Dat gebeurt automatisch, ook bij de site van de plaatselijke bakker.</p>
        <p>WordPress zelf is goed beveiligd. De meeste lekken zitten in plugins, en ernstige lekken worden soms al binnen een dag misbruikt. De cijfers staan in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken in websites</Link>. Snel bijwerken is dus de belangrijkste stap van allemaal.</p>

        <h2 id="updates">Hoe zet je automatische updates aan?</h2>
        <Kaartjes items={[
          { icoon: 'update', titel: <>1. WordPress zelf</>, tekst: <p>Kleine beveiligingsupdates gaan standaard vanzelf. Kijk bij &quot;Updates&quot; in je dashboard of ook grote updates automatisch mogen.</p> },
          { icoon: 'stekker', titel: <>2. Plugins en thema&apos;s</>, tekst: <p>Klik bij elke plugin op &quot;Automatische updates inschakelen&quot;. Doe hetzelfde bij &quot;Weergave&quot; en dan &quot;Thema&apos;s&quot;.</p> },
          { icoon: 'server', titel: <>3. PHP</>, tekst: <p>De programmeertaal waarin WordPress draait. Die kies je bij je hostingpartij, vaak met een keuzelijst in het klantpaneel. Neem PHP 8.3 of nieuwer.</p> },
        ]} />
        <p>Waarom zo nieuw? PHP 8.2 krijgt beveiligingsupdates tot en met 31 december 2026. Oudere versies krijgen ze al langer niet meer. Ook oude WordPress-versies krijgen geen beveiligingsupdates, zegt de <a href="https://developer.wordpress.org/advanced-administration/security/hardening/" rel="noopener">officiële beveiligingshandleiding van WordPress</a>.</p>
        <p>Bang dat een update je site breekt? Dat is zeldzaam, en met een goede back-up (stap 7) kun je meestal snel terug. Niet bijwerken is een veel groter risico.</p>

        <h2 id="plugins">Welke plugins moet je weghalen?</h2>
        <p><strong>4. Ruim op.</strong> Een plugin is als een extra deur in je huis: handig als je hem gebruikt, een risico als je hem vergeet. Verwijder:</p>
        <ul>
          <li>plugins die uitstaan. Uitzetten is niet genoeg, want de bestanden staan dan nog op je server;</li>
          <li>plugins van een oude actie of een vorige webbouwer;</li>
          <li>plugins die al lang geen update meer krijgen. In de WordPress-bibliotheek zie je wanneer de laatste was;</li>
          <li>thema&apos;s die je niet gebruikt. Houd één standaardthema over als reserve.</li>
        </ul>
        <p>Haal nieuwe plugins alleen uit de WordPress-bibliotheek of bij bekende bedrijven. Gebruik nooit &quot;gratis&quot; versies van betaalde plugins van andere sites: daar zit vaak kwaadaardige code in.</p>
        <ScanHalverwege>Zie of er op jouw WordPress-site verouderde software zichtbaar is.</ScanHalverwege>

        <h2 id="inloggen">Hoe beveilig je het inloggen?</h2>
        <p>Wachtwoorden die bij andere sites zijn gelekt, worden massaal uitgeprobeerd op WordPress-inlogpagina&apos;s. Zo houd je dat tegen:</p>
        <Vergelijk
          links={{ titel: <>Met tweestapsverificatie</>, tekst: <p>Iemand heeft je wachtwoord, maar niet de code op je telefoon. De deur blijft dicht.</p> }}
          rechts={{ titel: <>Alleen een wachtwoord</>, tekst: <p>Iemand heeft je wachtwoord en kan meteen alles op je site veranderen.</p> }}
          bijschrift={<>Een gestolen wachtwoord is dan niet meer genoeg.</>}
        />
        <ul>
          <li><strong>5. Sterke wachtwoorden en tweestapsverificatie.</strong> Neem voor elke beheerder een uniek, lang wachtwoord uit een wachtwoordmanager. Voor de extra code heb je een plugin nodig; er zijn betrouwbare gratis varianten. Gebruik geen gebruikersnaam als &quot;admin&quot;.</li>
          <li><strong>6. Beheerders nalopen.</strong> Kijk bij &quot;Gebruikers&quot; wie de rol &quot;Beheerder&quot; heeft. Verwijder de oud-medewerker, stagiair of vorige webbouwer. Wie alleen blogs schrijft, heeft genoeg aan &quot;Auteur&quot; of &quot;Redacteur&quot;.</li>
        </ul>

        <h2 id="backups">Hoe maak je een goede back-up?</h2>
        <p><strong>7. Bewaar hem op een andere plek.</strong> Een back-up op dezelfde server is als een reservesleutel die binnen aan de kapstok hangt: je hebt er niets aan als je buitengesloten bent. Na een hack kan ook die back-up besmet of verdwenen zijn.</p>
        <p>Kies een back-up die je hostingpartij los van je site bewaart, of een plugin die naar externe opslag kopieert.</p>
        <p>Een goede back-up bevat je bestanden én je database, waar je pagina&apos;s en bestellingen in staan. Test af en toe of terugzetten werkt.</p>
        <p>Gaat het toch mis? Lees dan <Link href="/artikelen/website-gehackt-controleren">hoe je controleert of je website gehackt is en wat je meteen doet</Link>. Weet je het zeker, lees dan <Link href="/artikelen/wordpress-gehackt">hoe je een gehackte WordPress-site herstelt</Link>.</p>

        <h2 id="instellingen">Welke instellingen regelt je webbouwer?</h2>
        <p>Voor deze drie punten heb je toegang tot de server nodig. Laat ze daarom liever doen. Dit deel is wat technischer; je hoeft het niet te snappen om erom te vragen.</p>
        <ul>
          <li><strong>8. Bestanden bewerken in het dashboard uitzetten.</strong> Met de regel <code>define( &apos;DISALLOW_FILE_EDIT&apos;, true );</code> in wp-config.php kan niemand meer via het dashboard code aanpassen. Dat maakt misbruik van een overgenomen account een stuk lastiger.</li>
          <li><strong>9. Bestandsrechten en wp-config.php.</strong> Alleen de mappen waar WordPress echt in moet schrijven, zoals /wp-content/, horen schrijfbaar te zijn. Het bestand wp-config.php, met je databasewachtwoord, moet extra goed zijn afgeschermd.</li>
          <li><strong>10. Beveiligingsinstellingen en https.</strong> Een geldig certificaat, alle bezoekers naar https en de belangrijkste security headers (instructies van je site aan de browser) aan. Hoe dat werkt, lees je in <Link href="/artikelen/security-headers-uitleg">security headers instellen</Link> en <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje</Link>. Laat ook het WordPress-versienummer verbergen, zodat niet iedereen kan aflezen welke versie je draait.</li>
        </ul>

        <h2 id="beveiligingsplugin">Heb je een beveiligingsplugin nodig?</h2>
        <p>Het kan helpen, bijvoorbeeld voor tweestapsverificatie, het blokkeren van te veel inlogpogingen of een melding als bestanden veranderen. Maar een alarm op een huis met open ramen heeft weinig zin. Doe dus eerst de stappen hierboven.</p>
        <p>Kies er hooguit één, uit de officiële bibliotheek, en houd ook die bijgewerkt. Twee beveiligingsplugins naast elkaar zitten elkaar vaak in de weg. Waarom een grens op inlogpogingen nu extra aandacht vraagt, lees je in <Link href="/artikelen/ai-hackers-website">wat Artex en andere AI-hackers voor jouw site betekenen</Link>.</p>

        <h2 id="controleren">Hoe controleer je of het gelukt is?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die ziet van buitenaf of je WordPress- en PHP-versie verouderd zijn (als je site die laat zien), of het slotje goed staat en welke instellingen ontbreken.</p>
        <Uitslag cijfer="D" tekst={<p><strong>Zichtbaar verouderde software?</strong> Dan is je cijfer hooguit een D. Na het bijwerken scan je opnieuw en zie je meteen of het beter is.</p>} />
        <p>Lekken in je plugins zelf vallen onder de volledige check. Die start binnenkort en draait alleen nadat je hebt laten zien dat de site van jou is.</p>
        <p>Laat je het liever doen? Stuur dan dit bericht:</p>
        <Bericht onderwerp={<>Beveiliging van mijn WordPress-site</>}>
          <p>Hoi,</p>
          <p>Kun je de beveiliging van mijn WordPress-site [jouwdomein.nl] nalopen? Ik wil graag:</p>
          <p>- automatische updates voor WordPress, plugins en thema&apos;s</p>
          <p>- ongebruikte plugins en thema&apos;s verwijderd</p>
          <p>- PHP 8.3 of nieuwer</p>
          <p>- tweestapsverificatie voor alle beheerders, en oude accounts weg</p>
          <p>- dagelijkse back-ups buiten de server</p>
          <p>- DISALLOW_FILE_EDIT aan</p>
          <p>- de punten uit het Hackwijzer-rapport opgelost</p>
          <p>Laat je me vooraf weten hoeveel tijd dat kost?</p>
        </Bericht>
        <p>Wat professionele hulp kost, staat in <Link href="/artikelen/kosten-website-beveiligen-mkb">wat website-beveiliging kost</Link>.</p>
      </>
    ),
  },
  {
    slug: 'spf-dkim-dmarc-uitleg',
    thema: 'mail',
    leesOok: ['dnssec-en-caa-uitleg', 'hoe-veilig-is-mijn-website', 'ssl-certificaat-en-https-uitleg'],
    titel: 'SPF, DKIM en DMARC: zo voorkom je nepmail uit jouw naam',
    seotitel: 'SPF, DKIM en DMARC uitgelegd',
    kort: 'SPF, DKIM en DMARC',
    omschrijving: 'Wat zijn SPF, DKIM en DMARC, waarom heb je ze nodig en hoe stel je ze in? Uitleg in gewone taal, met voorbeelden en een bericht voor je mailprovider.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <Opening>Een klant betaalt een factuur die jij nooit hebt gestuurd. De mail kwam van jouw adres, met jouw naam eronder. Alleen het rekeningnummer was van een oplichter. Hoe kan dat?</Opening>
        <KortAntwoord stappen={[
          <><strong>Test</strong> met een gratis scan of je domein SPF en DMARC heeft.</>,
          <><strong>Zet SPF en DKIM aan</strong> voor alles wat namens jou mailt.</>,
          <><strong>Zet DMARC aan</strong> en maak het beleid langzaam strenger.</>,
        ]}>
          <p>Een mail versturen met andermans adres als afzender is verrassend makkelijk. SPF, DKIM en DMARC zijn drie instellingen bij je domeinnaam waarmee mailservers controleren of een mail echt van jou komt.</p>
        </KortAntwoord>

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
        <p>Zie een afzender als het adres achterop een envelop: iedereen kan er iets opschrijven. Met deze drie instellingen kan de postbode het controleren.</p>
        <Vergelijk
          links={{ titel: <>Goed ingesteld</>, tekst: <p>Nepmail met jouw domein als afzender wordt herkend en geweigerd, of belandt in de spammap.</p> }}
          rechts={{ titel: <>Niet ingesteld</>, tekst: <p>Een valse factuur uit jouw naam kan gewoon in de inbox van je klant komen.</p> }}
          bijschrift={<>Je klant ziet in beide gevallen dezelfde afzender. De mailserver ziet het verschil.</>}
        />
        <p>Alles houd je er niet mee tegen. Een adres dat er alleen op lijkt, of mail uit een gehackte mailbox, komt er nog doorheen. Wel wordt het gebruik van jouw echte adres veel lastiger.</p>
        <p>Ook je eigen mail komt beter aan. Google eist sinds 1 februari 2024 dat <a href="https://support.google.com/mail/answer/81126?hl=en" rel="noopener">iedereen die naar Gmail mailt</a> in elk geval SPF of DKIM heeft. Wie meer dan 5.000 mails per dag stuurt, heeft ze alle drie nodig.</p>
        <p>Veel bedrijven zijn halverwege. In januari 2025 had volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/4-resultaten-e-mailscans" rel="noopener">CBS</a> 89,5 procent van de bedrijven met een website SPF. Maar bij slechts 17,2 procent was DMARC streng genoeg om nepmail echt tegen te houden.</p>
        <ScanHalverwege>Zie in een minuut of jouw domein SPF en DMARC heeft.</ScanHalverwege>

        <h2 id="spf">Wat is SPF?</h2>
        <p>SPF is de gastenlijst van je maildomein: een lijst met mailservers die namens jou mogen mailen. Je zet hem in de DNS, het adresboek van je domeinnaam, dat je beheert bij je domein- of hostingpartij. Zo ziet dat eruit:</p>
        <p><code>v=spf1 include:_spf.jouwmailprovider.nl -all</code></p>
        <p>In gewone taal: &quot;mail van mijn domein komt alleen van mijn mailprovider, de rest is niet van mij&quot;. Let op drie dingen:</p>
        <ul>
          <li><strong>Eén record.</strong> Mail je ook via een nieuwsbriefdienst of webshop? Dan komen die allemaal in hetzelfde SPF-record.</li>
          <li><strong>Het einde telt.</strong> <code>-all</code> betekent &quot;weigeren&quot; en <code>~all</code> betekent &quot;verdacht, maar doorlaten&quot;. Met DMARC erbij is <code>~all</code> ook prima.</li>
          <li><strong>Verzin de tekst niet zelf.</strong> Je mailprovider geeft je de juiste regel.</li>
        </ul>

        <h2 id="dkim">Wat is DKIM?</h2>
        <p>DKIM is een digitaal zegel op elke mail die je verstuurt. De ontvanger controleert met een sleutel uit jouw DNS of het zegel klopt. Zo is duidelijk dat de mail van jouw domein komt en onderweg niet is veranderd.</p>
        <p><strong>Wat je doet:</strong> zet DKIM aan bij je mailprovider. Vaak is dat een knop, plus een regel die je kopieert naar je DNS. Doe het ook voor diensten die namens jou mailen, zoals je nieuwsbrief.</p>

        <h2 id="dmarc">Wat is DMARC?</h2>
        <p>DMARC is de portier. Die kijkt of SPF of DKIM klopt en past bij de afzender die je klant ziet. Klopt het niet, dan bepaalt jouw regel wat er gebeurt. Je zet hem op <code>_dmarc.jouwdomein.nl</code>:</p>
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
        <p>Achter <code>rua=</code> staat het adres waar je rapporten krijgt. Daarin zie je wie er namens jouw domein mailt. Ze zijn technisch, maar er zijn gratis diensten die ze leesbaar maken.</p>

        <h2 id="instellen">Hoe stel je DMARC stap voor stap in?</h2>
        <p>Begin rustig, zodat je eigen mail niet per ongeluk wordt tegengehouden. Ook <a href="https://knowledge.workspace.google.com/admin/security/set-up-dmarc?hl=nl" rel="noopener">Google raadt aan</a> om licht te beginnen en het beleid langzaam strenger te maken:</p>
        <Stappen items={[
          { titel: <>Zorg dat SPF en DKIM kloppen</>, tekst: <p>Voor alles wat namens jou mailt: je gewone mail, nieuwsbrief, webshop en boekhoudpakket.</p> },
          { titel: <>Zet DMARC op <code>p=none</code></>, tekst: <p>Kijk een paar weken mee in de rapporten. Er wordt nog niets tegengehouden.</p> },
          { titel: <>Vul aan wat ontbreekt</>, tekst: <p>Zie je een dienst die je vergeten was? Voeg die toe aan SPF of zet daar DKIM aan.</p> },
          { titel: <>Ga naar <code>p=quarantine</code></>, tekst: <p>Doe dit als al je eigen mail goed door de controle komt. Nepmail gaat nu naar de spammap.</p> },
          { titel: <>Ga naar <code>p=reject</code></>, tekst: <p>Nu wordt nepmail die jouw domein als afzender gebruikt geweigerd door mailservers die DMARC controleren.</p> },
        ]} />
        <p>Laat je het liever regelen? Stuur dan dit bericht naar je mailprovider of hostingpartij:</p>
        <Bericht onderwerp={<>SPF, DKIM en DMARC instellen</>}>
          <p>Hoi,</p>
          <p>Kunnen jullie voor mijn domein [jouwdomein.nl] SPF, DKIM en DMARC goed instellen?</p>
          <p>Ik wil dat al mijn mail door de controle komt, ook via [nieuwsbriefdienst / webshop / boekhoudpakket]. DMARC mag beginnen met p=none, en na een paar weken naar p=quarantine en daarna p=reject.</p>
          <p>Willen jullie de DMARC-rapporten naar [adres] laten sturen?</p>
        </Bericht>

        <h2 id="niet-mailen">Wat als je vanaf je domein helemaal niet mailt?</h2>
        <p>Ook dan zijn deze instellingen nuttig. Denk aan de .com-versie van je naam, die je alleen hebt vastgelegd. Met twee regels zeg je dat niemand vanaf dat domein hoort te mailen:</p>
        <ul>
          <li>SPF: <code>v=spf1 -all</code></li>
          <li>DMARC op <code>_dmarc.jouwdomein.nl</code>: <code>v=DMARC1; p=reject</code></li>
        </ul>
        <p>Zo wordt het een stuk lastiger om dat domein te gebruiken om je klanten te misleiden.</p>

        <h2 id="controleren">Hoe controleer je of het goed staat?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die kijkt of je domein SPF en DMARC heeft, en of DMARC nepmail ook echt tegenhoudt. De volledige check, die binnenkort start, kijkt ook naar DKIM. Een uitgebreide gratis mailtest vind je op <a href="https://internet.nl/" rel="noopener">Internet.nl</a>. Belandt je eigen mail toch in de ongewenste map? Lees <Link href="/artikelen/mail-komt-in-spam-terecht">mail komt in spam terecht</Link>.</p>
        <p>Je domeinnaam zelf bescherm je met <Link href="/artikelen/dnssec-en-caa-uitleg">DNSSEC en CAA</Link>. Gaat er al nepmail uit jouw naam rond, of vertrouw je je site niet? Lees dan <Link href="/artikelen/website-gehackt-controleren">website gehackt: zo controleer je het</Link>.</p>
      </>
    ),
  },
  {
    slug: 'security-headers-uitleg',
    thema: 'instellingen',
    leesOok: ['ssl-certificaat-en-https-uitleg', 'meest-voorkomende-website-lekken', 'wordpress-website-beveiligen'],
    titel: 'Security headers instellen: uitleg en voorbeelden',
    seotitel: 'Security headers instellen en testen',
    kort: 'Security headers instellen',
    omschrijving: 'Wat zijn security headers, welke heb je nodig en hoe zet je ze aan in Apache, Nginx, WordPress of Cloudflare? Met voorbeelden die je zo kunt kopiëren.',
    bijgewerkt: '27 december 2026',
    iso: '2026-12-27',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <Opening>Je doet een scan en ziet een rij rode punten met namen als X-Frame-Options en Referrer-Policy. Het lijkt een vreemde taal. Gelukkig is de oplossing meestal niet meer dan een paar regels kopiëren.</Opening>
        <KortAntwoord stappen={[
          <><strong>Test</strong> welke headers je mist.</>,
          <><strong>Kopieer</strong> de regels voor jouw server, of stuur ze naar je webbouwer.</>,
          <><strong>Doe de Content Security Policy (CSP) als laatste</strong>, want die is maatwerk.</>,
        ]}>
          <p>Security headers zijn korte instructies die je server bij elke pagina meestuurt naar de browser van je bezoeker. Ze kosten niets en maken veelvoorkomende aanvallen lastiger.</p>
        </KortAntwoord>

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
        <p>Zie ze als de huisregels die een gast bij de voordeur krijgt. Je bezoeker merkt er niets van, maar de browser houdt zich eraan.</p>
        <Vergelijk
          links={{ titel: <>Met security headers</>, tekst: <p>De browser weigert je site te laden in een vreemde pagina. Met een goede CSP houdt hij ook onbekende code tegen.</p> }}
          rechts={{ titel: <>Zonder security headers</>, tekst: <p>Een nepsite kan jouw site onzichtbaar laden en je bezoeker op een verborgen knop laten klikken.</p> }}
          bijschrift={<>Zo&apos;n verborgen knop heet clickjacking.</>}
        />
        <p>Op veel kleine websites staan ze niet aan, omdat ze niet standaard meekomen. In januari 2025 had volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/3-resultaten-websitescans" rel="noopener">CBS</a> maar 13,7 procent van de kleine bedrijven (2 tot 10 werkzame personen) de header X-Frame-Options goed staan.</p>

        <h2 id="welke">Welke security headers heb je nodig?</h2>
        <p>Dit zijn de belangrijkste. De waarden komen van <a href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" rel="noopener">OWASP</a>, een open community voor webbeveiliging. Alleen bij HSTS beginnen we met één jaar; OWASP raadt daar twee jaar aan. De meeste kun je zo overnemen:</p>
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
        <ScanHalverwege>Zie per header of hij op jouw site aanstaat.</ScanHalverwege>

        <h2 id="csp">Hoe stel je een Content Security Policy in?</h2>
        <p>Een CSP is een gastenlijst: alleen wat op de lijst staat, mag laden. Een eenvoudig begin:</p>
        <p><code>default-src &apos;self&apos;; img-src &apos;self&apos; data:; frame-ancestors &apos;none&apos;</code></p>
        <p>In gewone taal: &quot;laad alles alleen van mijn eigen domein, plaatjes mogen ook ingebakken zijn, en niemand mag mijn site in een andere pagina laden&quot;.</p>
        <p>Bijna elke site laadt ook dingen van elders, zoals statistieken, een kaart of een betaalknop. Staat die bron niet op de lijst, dan werkt dat onderdeel niet meer. Doe het daarom in drie stappen:</p>
        <Stappen items={[
          { titel: <>Kijk eerst alleen mee</>, tekst: <p>Zet de regel als <code>Content-Security-Policy-Report-Only</code>. De browser blokkeert dan niets, maar laat in de ontwikkelaarstools zien wat hij zou blokkeren.</p> },
          { titel: <>Vul de lijst aan</>, tekst: <p>Voeg de bronnen toe die je echt gebruikt.</p> },
          { titel: <>Zet hem aan</>, tekst: <p>Werkt alles? Gebruik dan dezelfde regel als <code>Content-Security-Policy</code>.</p> },
        ]} />
        <p>Lukt dat nog niet, bijvoorbeeld door een ingewikkeld thema? Begin dan met alleen <code>frame-ancestors &apos;self&apos;</code>. Dan kunnen andere sites jouw pagina&apos;s niet meer insluiten. Controleer wel eerst of dat nergens bewust gebeurt. Stuurt je site al <code>X-Frame-Options: DENY</code>, kies dan <code>frame-ancestors &apos;none&apos;</code>, anders wordt de regel ruimer dan nu.</p>

        <h2 id="cookies">Wat zijn Secure, HttpOnly en SameSite bij cookies?</h2>
        <p>Cookies zijn kleine bestandjes die je browser onthoudt. Een inlogcookie is als een polsbandje op een festival: wie het heeft, mag naar binnen. Steelt iemand het, dan is die persoon ingelogd als jij. Drie instellingen helpen:</p>
        <Kaartjes items={[
          { icoon: 'slot', titel: <>Secure</>, tekst: <p>Het cookie gaat alleen mee over https.</p> },
          { icoon: 'code', titel: <>HttpOnly</>, tekst: <p>Scripts op de pagina kunnen het cookie niet lezen, dus ook kwaadaardige code niet.</p> },
          { icoon: 'doorsturen', titel: <>SameSite=Lax</>, tekst: <p>Het cookie gaat meestal niet mee als een andere site iets bij jouw site opvraagt.</p> },
        ]} />
        <p>Bij WordPress regelt je webbouwer dit in de instellingen of op de server. Heb je een winkel of site bij Shopify, Wix of Squarespace, dan zet het platform deze cookies en kun je ze meestal niet aanpassen.</p>

        <h2 id="aanzetten">Hoe zet je security headers aan?</h2>
        <p>Dat hangt af van waar je site draait. Dit deel is voor wie bij de serverinstellingen kan. Kun jij dat niet? Sla de code over en stuur het bericht hieronder.</p>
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
        <Bericht onderwerp={<>Security headers aanzetten</>}>
          <p>Hoi,</p>
          <p>Kun je op [jouwdomein.nl] deze security headers aanzetten?</p>
          <p>X-Content-Type-Options: nosniff</p>
          <p>X-Frame-Options: SAMEORIGIN</p>
          <p>Referrer-Policy: strict-origin-when-cross-origin</p>
          <p>Permissions-Policy: camera=(), microphone=(), geolocation=()</p>
          <p>Strict-Transport-Security: max-age=31536000 (alleen als de hele site via https werkt)</p>
          <p>Kun je ook een Content-Security-Policy opstellen, eerst in Report-Only-stand? Laat je me vooraf weten hoeveel tijd dat kost?</p>
        </Bericht>

        <h2 id="niet-doen">Welke headers kun je beter niet gebruiken?</h2>
        <p>Op oudere lijstjes zie je soms <code>X-XSS-Protection</code>. Die is achterhaald: OWASP raadt aan hem niet te gebruiken, of expliciet uit te zetten. Moderne browsers doen er niets meer mee, en oude browsers konden er zelfs nieuwe problemen door krijgen.</p>
        <p>Haal daarnaast headers weg die te veel vertellen. OWASP adviseert <code>X-Powered-By</code> te verwijderen en de <code>Server</code>-header weg te halen of nietszeggend te maken. Daarin staat vaak precies welke software en versie je gebruikt, en daarmee kan een aanvaller gericht zoeken. Meer daarover in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>

        <h2 id="testen">Hoe test je je security headers?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die laat per header zien of hij aanstaat, wat hij doet en wat je kunt doen. Ook je cookies worden bekeken.</p>
        <Uitslag cijfer="B" tekst={<p><strong>Een paar headers missen is geen ramp.</strong> De headers uit de groep beveiligingsinstellingen kosten samen hooguit 12 van de 100 punten. HSTS hoort bij https en telt apart mee.</p>} />
        <p>Scan na een aanpassing opnieuw om te zien of het gelukt is. Op <Link href="/scanner">hoe we scannen</Link> zie je precies wat we controleren.</p>
      </>
    ),
  },
  {
    slug: 'dnssec-en-caa-uitleg',
    thema: 'domein',
    leesOok: ['spf-dkim-dmarc-uitleg', 'ssl-certificaat-en-https-uitleg', 'security-headers-uitleg'],
    titel: 'DNSSEC en CAA: je domeinnaam beveiligen in gewone taal',
    seotitel: 'DNSSEC en CAA in gewone taal',
    kort: 'DNSSEC en CAA',
    omschrijving: 'Wat zijn DNSSEC en een CAA-record, waarom beschermen ze je domeinnaam en hoe zet je ze aan? Uitleg in gewone taal, met een bericht voor je domeinprovider.',
    bijgewerkt: '22 december 2026',
    iso: '2026-12-22',
    gepubliceerd: '2026-12-21',
    inhoud: () => (
      <>
        <Opening>Een klant typt jouw webadres foutloos in en komt toch ergens anders uit. Het gebeurt niet vaak, maar het kan, en zelf merk je het niet snel. Gelukkig bescherm je de weg naar je site met twee gratis instellingen.</Opening>
        <KortAntwoord stappen={[
          <><strong>Controleer</strong> met een scan of ze aanstaan.</>,
          <><strong>Zet DNSSEC aan</strong> bij je domeinprovider, vaak met één knop.</>,
          <><strong>Voeg CAA-records toe:</strong> één regel per uitgever in je DNS.</>,
        ]}>
          <p>DNSSEC zorgt dat bezoekers van jouw domeinnaam niet ongemerkt naar een vals adres worden gestuurd. Een CAA-record legt vast wie een certificaat (het slotje) voor jouw domein mag uitgeven. Allebei zijn ze gratis.</p>
        </KortAntwoord>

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
        <p>DNS is het telefoonboek van het internet. Typt iemand jouwdomein.nl in, dan zoekt de computer daar op bij welke server die naam hoort. Pas daarna laadt je site. Ook voor e-mail werkt het zo.</p>
        <p>Alleen controleert dat telefoonboek van zichzelf niet of een antwoord echt is.</p>
        <Vergelijk
          links={{ titel: <>Echt antwoord</>, tekst: <p>Je bezoeker typt jouwdomein.nl en komt op jouw site.</p> }}
          rechts={{ titel: <>Vals antwoord</>, tekst: <p>Je bezoeker typt jouwdomein.nl en wordt naar een andere server gestuurd, bijvoorbeeld met een nagemaakte site.</p> }}
          bijschrift={<>Dit heet DNS-spoofing: iemand schuift er een vals antwoord tussen.</>}
        />

        <h2 id="dnssec">Wat doet DNSSEC?</h2>
        <p>DNSSEC zet een digitale handtekening op de gegevens in je DNS. Klopt die niet, dan wordt het antwoord geweigerd. Volgens <a href="https://www.sidn.nl/en/modern-internet-standards/dnssec" rel="noopener">SIDN</a>, de organisatie achter .nl, beschermt dat tegen DNS-spoofing.</p>
        <p>Het controleert alleen of de gegevens echt zijn. Het versleutelt niets en beveiligt niet de computer van je bezoeker.</p>
        <p>Heb je het nog niet? Dan ben je niet de enige. In januari 2025 slaagde volgens het <a href="https://www.cbs.nl/nl-nl/longread/aanvullende-statistische-diensten/2025/toepassing-van-internetstandaarden-voor-websites-van-bedrijven-2024/3-resultaten-websitescans" rel="noopener">CBS</a> 54,6 procent van de kleine bedrijven (2 tot 10 werkzame personen) voor de DNSSEC-test. Bijna de helft dus niet.</p>
        <ScanHalverwege>Staat DNSSEC bij jou aan? Je ziet het in een minuut.</ScanHalverwege>

        <h2 id="dnssec-aanzetten">Hoe zet je DNSSEC aan?</h2>
        <p>Dat hangt af van wie je DNS beheert. Meestal is dat de partij waar je je domeinnaam hebt geregistreerd, of je hostingpartij.</p>
        <Kaartjes items={[
          { icoon: 'server', titel: <>Je domeinprovider beheert je DNS</>, tekst: <p>Bij veel Nederlandse providers is het een knop in het klantpaneel. Soms staat het al aan. De provider regelt de rest met SIDN.</p> },
          { icoon: 'doorsturen', titel: <>Je DNS staat ergens anders</>, tekst: <p>Bijvoorbeeld bij Cloudflare. Zet DNSSEC daar aan en voer de gegevens die je krijgt in bij de partij waar je domeinnaam is geregistreerd.</p> },
        ]} />
        <div className="notice warn"><p><strong>Let op bij een verhuizing:</strong> stap nooit over naar een andere DNS-partij zonder DNSSEC eerst uit te zetten. Anders kan je site een tijd onbereikbaar zijn.</p></div>
        <p>Weet je het niet zeker? Stuur dan dit bericht naar je domeinprovider:</p>
        <Bericht onderwerp={<>DNSSEC en CAA voor mijn domein</>}>
          <p>Hoi,</p>
          <p>Staat DNSSEC aan voor mijn domein [jouwdomein.nl]? Zo niet, kunnen jullie het aanzetten?</p>
          <p>Kunnen jullie ook CAA-records toevoegen voor alle partijen die certificaten maken en vernieuwen voor mijn domein en subdomeinen? Mijn website draait bij [naam van je hostingpartij of platform]. Weten jullie niet zeker welke partijen dat zijn, voeg het dan nog niet toe.</p>
          <p>Laat je me weten als ik zelf iets moet doen?</p>
        </Bericht>

        <h2 id="caa">Wat is een CAA-record?</h2>
        <p>Er zijn tientallen erkende partijen die certificaten uitgeven, de bestanden achter het slotje. Zonder CAA-record mag volgens <a href="https://letsencrypt.org/docs/caa/" rel="noopener">Let&apos;s Encrypt</a> elk van die partijen er een voor jouw domein uitgeven, als de aanvrager kan aantonen dat hij het domein beheert.</p>
        <p>Met CAA-records zeg je: &quot;alleen deze partijen mogen dat&quot;. Erkende partijen moeten dat controleren voordat ze iets uitgeven, volgens de internetstandaard <a href="https://datatracker.ietf.org/doc/html/rfc8659.html" rel="noopener">RFC 8659</a>. Het is geen ijzeren slot, maar het maakt misbruik een stuk lastiger.</p>

        <h2 id="caa-instellen">Hoe stel je een CAA-record in?</h2>
        <Stappen items={[
          { titel: <>Zoek uit wie je certificaten uitgeeft</>, tekst: <p>Vraag je hostingpartij of platform welke uitgevers ze gebruiken, ook voor het vernieuwen. Het slotje in je browser laat alleen de uitgever van nu zien, en sommige partijen wisselen.</p> },
          { titel: <>Voeg voor elke uitgever een regel toe in je DNS</>, tekst: <p>Voor Let&apos;s Encrypt is dat <code>jouwdomein.nl CAA 0 issue &quot;letsencrypt.org&quot;</code>. De regels gelden ook voor je subdomeinen, dus denk aan een webshop of boekingssysteem op een eigen adres.</p> },
          { titel: <>Controleer of je certificaat nog vernieuwt</>, tekst: <p>Vergeet je een partij, dan kan die geen nieuw certificaat uitgeven en verloopt je slotje. Vraag bij twijfel je hostingpartij welke regels nodig zijn.</p> },
        ]} />
        <div className="notice warn"><p><strong>Heb je een Shopify-winkel?</strong> Dan is alleen Let&apos;s Encrypt niet genoeg. Volgens <a href="https://help.shopify.com/en/manual/domains/ssl" rel="noopener">Shopify</a> heb je geen CAA-record nodig. Gebruik je het toch, sta dan alle drie toe: <code>letsencrypt.org</code>, <code>pki.goog</code> en <code>ssl.com</code>. <a href="https://support.wix.com/en/article/request-supporting-caa-records" rel="noopener">Wix</a> ondersteunt CAA-records niet. Voeg ze daar dus niet toe.</p></div>
        <p>Weet je niet zeker welke uitgevers je nodig hebt? Laat het CAA-record dan weg. Je certificaat werkt ook zonder.</p>
        <p>Hoe vaak certificaten vernieuwd moeten worden, lees je in <Link href="/artikelen/ssl-certificaat-en-https-uitleg">SSL, HTTPS en het slotje</Link>.</p>

        <h2 id="securitytxt">Wat is security.txt?</h2>
        <p>Stel dat iemand een probleem op je site ontdekt en je wil waarschuwen. Bij wie moet die persoon zijn? Daar is security.txt voor: een klein tekstbestand op <code>/.well-known/security.txt</code> met een contactadres en een einddatum.</p>
        <p>Goedwillende onderzoekers haken af als ze geen contact kunnen vinden. Op <a href="https://securitytxt.org/" rel="noopener">securitytxt.org</a> maak je het bestand gratis, en het kost je vijf minuten.</p>

        <h2 id="controleren">Hoe controleer je of het goed staat?</h2>
        <p>Doe een <Scan /> van Hackwijzer. Die kijkt of DNSSEC aanstaat, of er een CAA-record is en of je een security.txt hebt. Ook het slotje, je instellingen en je mail komen langs.</p>
        <p>Nepmail uit jouw naam voorkom je met <Link href="/artikelen/spf-dkim-dmarc-uitleg">SPF, DKIM en DMARC</Link>. En wat er bij websites het vaakst misgaat, lees je in <Link href="/artikelen/meest-voorkomende-website-lekken">de 5 meest voorkomende zwakke plekken</Link>.</p>
      </>
    ),
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}
