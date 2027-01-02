// Vaste Nederlandse teksten per bevinding. De sleutel koppelt de uitkomst van een check
// aan de uitleg ("waarom is dit belangrijk?") en de oplossing ("wat kun je doen?").
// ernst: kritiek | hoog | middel | laag | info
// aftrek: punten van de 100. plafond: hoogst haalbare cijfer bij deze bevinding.

export const GROUPS = {
  certificaat: 'Het slotje (certificaat)',
  verbinding: 'Beveiligde verbinding',
  headers: 'Beveiligingsinstellingen van de server',
  software: 'Zichtbare software',
  inhoud: 'Inhoud van de pagina',
  mail: 'E-mail, domein en contactpunt',
  // Alleen in de volledige check:
  plugins: 'Plugins, thema en CMS',
  bestanden: 'Bestanden die openstaan',
  toegang: 'Inloggen en beheer',
  omgeving: 'Subdomeinen en lijkende domeinnamen',
};

export const CATALOG = {
  'https.geen': {
    groep: 'certificaat', ernst: 'kritiek', aftrek: 50, plafond: 'F',
    titel: 'Je site werkt niet via een beveiligde verbinding (https)',
    uitleg: 'Zonder https gaat alles wat bezoekers invullen, zoals wachtwoorden of een contactformulier, onversleuteld over het internet. Browsers zetten er "Niet veilig" bij.',
    oplossing: 'Vraag je hostingpartij om een gratis certificaat (Let\'s Encrypt) aan te zetten. Bij de meeste partijen is dat één vinkje in het klantpaneel.',
  },
  'cert.verlopen': {
    groep: 'certificaat', ernst: 'kritiek', aftrek: 50, plafond: 'F',
    titel: 'Het certificaat van je site is verlopen',
    uitleg: 'Bezoekers krijgen een grote waarschuwing in hun browser en de meeste haken direct af. De verbinding is niet meer te vertrouwen.',
    oplossing: 'Laat het certificaat vandaag vernieuwen bij je hostingpartij, en zet automatisch verlengen aan zodat het niet opnieuw gebeurt.',
  },
  'cert.ongeldig': {
    groep: 'certificaat', ernst: 'kritiek', aftrek: 40, plafond: 'F',
    titel: 'Het certificaat wordt niet vertrouwd',
    uitleg: 'Het certificaat past niet bij dit webadres of komt niet van een erkende uitgever. Browsers tonen dan een waarschuwing en bezoekers kunnen niet zien of ze echt op jouw site zijn.',
    oplossing: 'Laat je hostingpartij een geldig certificaat plaatsen dat ook dit exacte adres dekt (met én zonder www).',
  },
  'cert.keten': {
    groep: 'certificaat', ernst: 'middel', aftrek: 5,
    titel: 'Je server stuurt het certificaat niet compleet mee',
    uitleg: 'Er ontbreekt een tussencertificaat. De meeste browsers halen dat zelf op, dus veel bezoekers merken niets. Sommige apps, oudere apparaten en andere servers kunnen je site daardoor niet openen.',
    oplossing: 'Vraag je hostingpartij om het tussencertificaat (de "chain" of "CA bundle") ook te installeren.',
  },
  'cert.bijna-verlopen': {
    groep: 'certificaat', ernst: 'hoog', aftrek: 10,
    titel: 'Het certificaat verloopt binnenkort',
    uitleg: 'Als het certificaat verloopt, krijgen bezoekers een waarschuwing en blijven ze weg.',
    oplossing: 'Controleer of automatisch verlengen aanstaat. Zo niet, vraag je hostingpartij het certificaat op tijd te vernieuwen.',
  },
  'cert.ok': { groep: 'certificaat', ok: true, titel: 'Het certificaat is geldig' },

  'tls.oud': {
    groep: 'verbinding', ernst: 'hoog', aftrek: 10, plafond: 'C',
    titel: 'De server accepteert nog verouderde versleuteling (TLS 1.0 of 1.1)',
    uitleg: 'Deze oude versies hebben bekende zwakke plekken en worden door moderne browsers niet meer gebruikt. Ze laten alleen een achterdeur open.',
    oplossing: 'Vraag je hostingpartij of webbouwer om TLS 1.0 en 1.1 uit te zetten. Alleen TLS 1.2 en 1.3 zijn nog nodig.',
  },
  'tls.geen-13': {
    groep: 'verbinding', ernst: 'laag', aftrek: 3,
    titel: 'De nieuwste versleuteling (TLS 1.3) staat niet aan',
    uitleg: 'TLS 1.3 is sneller en veiliger dan oudere versies. Het is geen groot probleem, wel een teken dat de server niet helemaal bij is.',
    oplossing: 'Vraag je hostingpartij of TLS 1.3 aan kan. Bij moderne servers is dat standaard.',
  },
  'tls.ok': { groep: 'verbinding', ok: true, titel: 'De versleuteling is modern' },

  'redirect.geen': {
    groep: 'verbinding', ernst: 'hoog', aftrek: 15,
    titel: 'Je site stuurt bezoekers niet automatisch naar de beveiligde versie',
    uitleg: 'Wie je adres zonder https intypt, blijft op de onbeveiligde versie. Wat die bezoeker invult, kan onderweg worden meegelezen.',
    oplossing: 'Zet in je hostingpaneel of CMS "altijd https gebruiken" of "HTTPS forceren" aan. In WordPress kan dat ook met een plugin als Really Simple SSL.',
  },
  'redirect.ok': { groep: 'verbinding', ok: true, titel: 'Bezoekers gaan automatisch naar https' },
  'hsts.ontbreekt': {
    groep: 'verbinding', ernst: 'middel', aftrek: 8,
    titel: 'De browser krijgt geen opdracht om altijd https te gebruiken (HSTS)',
    uitleg: 'HSTS is een instructie aan de browser: "kom hier alleen nog beveiligd binnen". Zonder die instructie kan een aanvaller op bijvoorbeeld openbare wifi een bezoeker naar een onbeveiligde versie lokken.',
    oplossing: 'Laat je webbouwer de header Strict-Transport-Security: max-age=31536000 toevoegen. Doe dit pas als je hele site via https werkt.',
  },
  'hsts.kort': {
    groep: 'verbinding', ernst: 'laag', aftrek: 3,
    titel: 'De browser onthoudt maar kort dat hij https moet gebruiken (HSTS)',
    uitleg: 'De browser onthoudt de instructie minder dan een half jaar. Daarna is de bezoeker weer even onbeschermd.',
    oplossing: 'Zet max-age op minstens 15552000 (een half jaar), liefst 31536000 (een jaar).',
  },
  'hsts.ok': { groep: 'verbinding', ok: true, titel: 'De browser weet dat hij altijd https moet gebruiken (HSTS)' },
  'www.cert': {
    groep: 'verbinding', ernst: 'middel', aftrek: 5,
    titel: 'Je site met of zonder www heeft geen geldig certificaat',
    uitleg: 'Wie je adres net anders intypt, bijvoorbeeld met of zonder www ervoor, krijgt een grote waarschuwing in de browser in plaats van je site. Veel bezoekers haken dan af of denken dat je site gehackt is.',
    oplossing: 'Vraag je hostingpartij om een certificaat dat zowel jouwdomein.nl als www.jouwdomein.nl dekt, en laat de ene versie doorsturen naar de andere.',
  },
  'www.dubbel': {
    groep: 'verbinding', ernst: 'laag', aftrek: 2,
    titel: 'Je site staat op twee adressen: met en zonder www',
    uitleg: 'Beide versies tonen je site, maar sturen niet naar één vast adres. Inloggen of een winkelmandje werkt dan soms op het ene adres wel en op het andere niet, en Google ziet twee kopieën van je site.',
    oplossing: 'Kies één hoofdadres en laat de andere versie daar permanent (met een 301-doorverwijzing) naartoe sturen. In je hostingpaneel of CMS is dat meestal één instelling.',
  },
  'www.ok': { groep: 'verbinding', ok: true, titel: 'Met en zonder www komt alles op één adres uit' },

  'header.csp': {
    groep: 'headers', ernst: 'middel', aftrek: 8,
    titel: 'Je site vertelt de browser niet welke scripts mogen laden (CSP ontbreekt)',
    uitleg: 'Deze instelling vertelt de browser van welke plekken je site scripts mag laden. Lukt het een aanvaller toch een stukje code in je site te krijgen, dan blokkeert de browser het.',
    oplossing: 'Laat je webbouwer een Content-Security-Policy instellen. Begin eenvoudig, bijvoorbeeld met frame-ancestors \'self\'; object-src \'none\'; base-uri \'self\', en breid later uit.',
  },
  'header.csp.ok': { groep: 'headers', ok: true, titel: 'Je site geeft de browser regels mee over wat er mag laden (CSP)' },
  'header.frame': {
    groep: 'headers', ernst: 'middel', aftrek: 5,
    titel: 'Je site kan onzichtbaar in een andere site worden geladen',
    uitleg: 'Een kwaadwillende site kan jouw pagina verstopt in een eigen pagina laden en bezoekers zo op knoppen laten klikken die ze niet zien (clickjacking).',
    oplossing: 'Voeg de header X-Frame-Options: SAMEORIGIN toe, of frame-ancestors \'self\' in je Content-Security-Policy.',
  },
  'header.frame.ok': { groep: 'headers', ok: true, titel: 'Je site is beschermd tegen verstopt laden (clickjacking)' },
  'header.xcto': {
    groep: 'headers', ernst: 'laag', aftrek: 4,
    titel: 'De browser mag raden wat voor bestand hij krijgt (X-Content-Type-Options ontbreekt)',
    uitleg: 'Zonder deze header gaat een browser soms zelf raden wat voor bestand iets is. Daardoor kan een geüpload bestand onbedoeld als code worden uitgevoerd.',
    oplossing: 'Voeg de header X-Content-Type-Options: nosniff toe. Dat is één regel en heeft geen bijwerkingen.',
  },
  'header.xcto.ok': { groep: 'headers', ok: true, titel: 'De browser hoeft niet te raden wat voor bestand hij krijgt (X-Content-Type-Options)' },
  'header.referrer': {
    groep: 'headers', ernst: 'laag', aftrek: 2,
    titel: 'Andere sites kunnen zien van welke pagina je bezoeker komt (Referrer-Policy ontbreekt)',
    uitleg: 'Als een bezoeker op een link naar een andere site klikt, kan het volledige adres van jouw pagina meegestuurd worden, soms met persoonlijke gegevens erin.',
    oplossing: 'Voeg de header Referrer-Policy: strict-origin-when-cross-origin toe.',
  },
  'header.referrer.ok': { groep: 'headers', ok: true, titel: 'Je site regelt wat andere sites over je bezoeker te zien krijgen (Referrer-Policy)' },
  'header.permissions': {
    groep: 'headers', ernst: 'info', aftrek: 1,
    titel: 'Je site legt niet vast of hij camera, microfoon of locatie mag gebruiken (Permissions-Policy ontbreekt)',
    uitleg: 'Hiermee leg je vast dat je site bijvoorbeeld nooit om camera, microfoon of locatie vraagt. Een extra slot op de deur, geen groot gat.',
    oplossing: 'Voeg bijvoorbeeld Permissions-Policy: camera=(), microphone=(), geolocation=() toe.',
  },
  'header.permissions.ok': { groep: 'headers', ok: true, titel: 'Je site legt vast wat hij op het apparaat van je bezoeker mag gebruiken (Permissions-Policy)' },
  'cookies.onveilig': {
    groep: 'headers', ernst: 'middel', aftrek: 5,
    titel: 'Cookies zijn niet goed afgeschermd',
    uitleg: 'Cookies zonder de juiste vlaggen (Secure, HttpOnly, SameSite) kunnen worden meegelezen of door kwaadaardige scripts worden gestolen. Bij een inlogcookie kan iemand zo je sessie overnemen.',
    oplossing: 'Laat je webbouwer cookies instellen met Secure, HttpOnly (als scripts ze niet nodig hebben) en SameSite=Lax.',
  },
  'cookies.ok': { groep: 'headers', ok: true, titel: 'Cookies zijn goed afgeschermd' },

  'software.verouderd': {
    groep: 'software', ernst: 'hoog', aftrek: 15, plafond: 'D',
    titel: 'Je site gebruikt verouderde software',
    uitleg: 'Van oude versies zijn de zwakke plekken openbaar bekend. Hackers scannen het internet automatisch op precies deze versies.',
    oplossing: 'Werk de genoemde software bij naar de nieuwste versie, of vraag je webbouwer of hostingpartij dat te doen. Zet automatische updates aan waar dat kan.',
  },
  'software.versie-zichtbaar': {
    groep: 'software', ernst: 'laag', aftrek: 4,
    titel: 'Je site vertelt welke softwareversies hij gebruikt',
    uitleg: 'Daarmee geef je een aanvaller een boodschappenlijstje. Het is geen lek, maar het maakt gericht zoeken makkelijker.',
    oplossing: 'Laat je hostingpartij of webbouwer versienummers verbergen (bijvoorbeeld server_tokens off bij nginx, ServerTokens Prod bij Apache, expose_php = Off bij PHP).',
  },
  'software.ok': { groep: 'software', ok: true, titel: 'Geen verouderde software gevonden' },

  'inhoud.gemengd': {
    groep: 'inhoud', ernst: 'middel', aftrek: 6,
    titel: 'Je beveiligde pagina laadt onderdelen via een onbeveiligde verbinding',
    uitleg: 'Afbeeldingen, scripts of stijlbestanden die via http:// komen, kunnen onderweg worden vervangen. Browsers blokkeren ze vaak, waardoor je site er kapot uit kan zien.',
    oplossing: 'Vervang in je site alle adressen die met http:// beginnen door https://. In WordPress kan een plugin als Better Search Replace daarbij helpen.',
  },
  'inhoud.ok': { groep: 'inhoud', ok: true, titel: 'Alle onderdelen laden beveiligd' },

  'mail.spf': {
    groep: 'mail', ernst: 'middel', aftrek: 5,
    titel: 'Nergens staat wie er namens jou mag mailen (SPF ontbreekt)',
    uitleg: 'SPF vertelt andere mailservers welke servers namens jouw domein mogen mailen. Zonder SPF kan iedereen makkelijker mail versturen die van jou lijkt te komen.',
    oplossing: 'Vraag je mailprovider om het juiste SPF-record en zet dat in je DNS. Mail je niet vanaf dit domein? Gebruik dan v=spf1 -all.',
  },
  'mail.spf-open': {
    groep: 'mail', ernst: 'hoog', aftrek: 10,
    titel: 'Iedereen mag namens jou mailen (SPF staat te ruim)',
    uitleg: 'Het record eindigt op +all of ?all. Daarmee staat er in feite dat elke server ter wereld jouw mail mag versturen.',
    oplossing: 'Laat het record eindigen op ~all, en later op -all als al je mail goed aankomt.',
  },
  'mail.spf-dubbel': {
    groep: 'mail', ernst: 'middel', aftrek: 5,
    titel: 'Je mail kan in de spam komen, want er zijn twee of meer regels voor wie mag mailen (SPF)',
    uitleg: 'Er mag er maar één zijn. Staan er twee, dan keuren ontvangers ze allebei af en komt je mail vaker in de spam.',
    oplossing: 'Voeg de records samen tot één record en verwijder de rest.',
  },
  'mail.spf.ok': { groep: 'mail', ok: true, titel: 'Er staat vast wie er namens jou mag mailen (SPF)' },
  'mail.dmarc': {
    groep: 'mail', ernst: 'middel', aftrek: 5,
    titel: 'Oplichters kunnen makkelijker mailen uit jouw naam (DMARC ontbreekt)',
    uitleg: 'DMARC vertelt ontvangers wat ze moeten doen met nepmail uit jouw naam. Zonder DMARC komt phishing met jouw afzender makkelijker in de inbox van je klanten.',
    oplossing: 'Zet een TXT-record op _dmarc.jouwdomein.nl, bijvoorbeeld v=DMARC1; p=none; rua=mailto:dmarc@jouwdomein.nl. Kijk een paar weken in de overzichten of al je eigen mail wordt goedgekeurd en ga dan pas naar p=quarantine.',
  },
  'mail.dmarc-zwak': {
    groep: 'mail', ernst: 'laag', aftrek: 2,
    titel: 'Nepmail uit jouw naam wordt nog niet tegengehouden (DMARC staat op p=none)',
    uitleg: 'Met p=none wordt nepmail alleen gemeld, niet tegengehouden. Prima om mee te beginnen, maar het beschermt je klanten nog niet.',
    oplossing: 'Laat eerst overzichten naar je toe sturen (rua) en kijk een paar weken of al je eigen mail wordt goedgekeurd. Zet de regel daarna op p=quarantine.',
  },
  'mail.dmarc.ok': { groep: 'mail', ok: true, titel: 'Nepmail uit jouw naam wordt tegengehouden (DMARC)' },
  'dns.dnssec': {
    groep: 'mail', ernst: 'laag', aftrek: 3,
    titel: 'Je domeinnaam is niet beschermd tegen omleiden naar een vals adres (DNSSEC staat uit)',
    uitleg: 'DNSSEC zorgt dat bezoekers niet ongemerkt naar een vals adres kunnen worden gestuurd als ze jouw domeinnaam intypen.',
    oplossing: 'Bij de meeste Nederlandse registrars is DNSSEC één knop in het klantpaneel. Vraag het anders na bij je domeinprovider.',
  },
  'dns.dnssec.ok': { groep: 'mail', ok: true, titel: 'Je domeinnaam is beschermd tegen omleiden naar een vals adres (DNSSEC)' },
  'dns.caa': {
    groep: 'mail', ernst: 'info', aftrek: 1,
    titel: 'Je hebt niet vastgelegd wie een certificaat voor je domein mag maken (CAA ontbreekt)',
    uitleg: 'Met een CAA-record leg je vast welke partijen een certificaat voor jouw domein mogen uitgeven. Zo kan een ander er niet zomaar een aanvragen.',
    // De site maakt dit advies preciezer als we het platform kennen, zie web/lib/advies.ts.
    oplossing: 'Een CAA-record is niet verplicht. Wil je het toch, vraag dan eerst je hostingpartij welke uitgevers je certificaten maken en vernieuwen, ook voor subdomeinen. Zet ze er allemaal in. Vergeet je er een, dan kan het vernieuwen van je certificaat mislukken.',
  },
  'dns.caa.mist': {
    groep: 'mail', ernst: 'middel', aftrek: 3,
    titel: 'Het vernieuwen van je certificaat kan mislukken (CAA-record is niet compleet)',
    uitleg: 'Je CAA-record staat niet alle uitgevers toe die Shopify gebruikt. Zolang je huidige certificaat geldig is, merk je er niets van. Daarna kan het vernieuwen mislukken en krijgen bezoekers een waarschuwing.',
    oplossing: 'Voeg in je DNS voor elke ontbrekende uitgever een CAA-record toe. Voor Shopify zijn dat letsencrypt.org, pki.goog en ssl.com. Of verwijder de CAA-records helemaal, want verplicht zijn ze niet.',
  },
  'dns.caa.ok': { groep: 'mail', ok: true, titel: 'Je hebt vastgelegd wie een certificaat voor je domein mag maken (CAA)' },
  'securitytxt': {
    groep: 'mail', ernst: 'info', aftrek: 1,
    titel: 'Wie een lek vindt, weet niet bij wie hij dat kan melden (security.txt ontbreekt)',
    uitleg: 'Vindt een goedwillende onderzoeker een probleem op je site, dan weet hij met een security.txt-bestand meteen bij wie hij het kan melden.',
    oplossing: 'Zet een bestand op /.well-known/security.txt met een contactadres. Op securitytxt.org kun je er gratis een maken.',
  },
  'securitytxt.ok': { groep: 'mail', ok: true, titel: 'Wie een lek vindt, weet bij wie hij dat kan melden (security.txt)' },

  // ---------- Alleen in de volledige check (diep.js) ----------
  'plugins.lek': {
    groep: 'plugins', ernst: 'kritiek', aftrek: 25, plafond: 'E',
    titel: 'Je site gebruikt onderdelen met een bekend lek',
    uitleg: 'Van deze versies staat openbaar beschreven hoe je erin komt. Zulke lekken worden automatisch op grote schaal geprobeerd, ook bij kleine sites.',
    oplossing: 'Maak een back-up en werk de genoemde onderdelen vandaag bij naar een versie waarin het lek gedicht is.',
  },
  'plugins.geen-oplossing': {
    groep: 'plugins', ernst: 'kritiek', aftrek: 25, plafond: 'E',
    titel: 'Een onderdeel heeft een bekend lek waar geen update voor is',
    uitleg: 'De maker heeft dit lek niet gedicht. Bijwerken helpt dus niet; zolang het onderdeel op je site staat, blijft het gat open.',
    oplossing: 'Schakel het onderdeel uit, verwijder het en kies een alternatief dat wel wordt onderhouden.',
  },
  'plugins.gestopt': {
    groep: 'plugins', ernst: 'middel', aftrek: 6,
    titel: 'Een plugin wordt niet meer onderhouden',
    uitleg: 'De plugin is uit de WordPress-winkel gehaald of kreeg al ruim twee jaar geen update. Wordt er morgen een lek gevonden, dan komt er waarschijnlijk geen oplossing.',
    oplossing: 'Zoek een vergelijkbare plugin die wel wordt bijgehouden en stap rustig over.',
  },
  'plugins.verouderd': {
    groep: 'plugins', ernst: 'laag', aftrek: 4,
    titel: 'Er staan updates klaar voor je plugins',
    uitleg: 'In deze versies kennen we geen lek. Maar wie achterloopt, loopt ook achter als er wel een lek wordt gedicht.',
    oplossing: 'Maak een back-up, werk de plugins bij en zet automatische updates aan.',
  },
  'plugins.ok': { groep: 'plugins', ok: true, titel: 'Geen bekende lekken in de plugins en het thema die we herkenden' },
  'js.lek': {
    groep: 'plugins', ernst: 'middel', aftrek: 8,
    titel: 'Je site laadt een scriptbibliotheek met een bekend lek',
    uitleg: 'Een bibliotheek is kant-en-klare code die je site in de browser van je bezoeker uitvoert. Of het lek bij jou te misbruiken is, hangt af van hoe je site de code gebruikt.',
    oplossing: 'Werk de bibliotheek bij, of werk het thema of de plugin bij die hem meelevert. Test daarna je menu, formulieren en fotosliders.',
  },

  'bestand.geheim': {
    groep: 'bestanden', ernst: 'kritiek', aftrek: 50, plafond: 'F',
    titel: 'Een bestand met geheime gegevens is voor iedereen te openen',
    uitleg: 'In dit soort bestanden staan vaak wachtwoorden van je database of sleutels van andere diensten. Wie het adres raadt, kan ze lezen. Wij hebben alleen gekeken wat voor bestand het is en bewaren de inhoud niet.',
    oplossing: 'Haal het bestand direct van de server of blokkeer de toegang, en vervang alle wachtwoorden en sleutels die erin stonden.',
  },
  'bestand.backup': {
    groep: 'bestanden', ernst: 'kritiek', aftrek: 50, plafond: 'F',
    titel: 'Een back-up van je site of database is voor iedereen te downloaden',
    uitleg: 'Een back-up bevat meestal alles: klantgegevens, wachtwoorden en instellingen. Is hij al door iemand gedownload, dan kan dat een datalek zijn dat je binnen 72 uur moet melden.',
    oplossing: 'Haal de back-up direct weg, vraag je hostingpartij in de logboeken te kijken of iemand hem heeft gedownload, en vervang de wachtwoorden.',
  },
  'bestand.broncode': {
    groep: 'bestanden', ernst: 'hoog', aftrek: 25, plafond: 'E',
    titel: 'De map met je broncode (Git of SVN) staat open',
    uitleg: 'Hiermee kan iemand vaak de volledige code van je site ophalen, met oude versies en soms wachtwoorden erin.',
    oplossing: 'Blokkeer de map op de server en vervang wachtwoorden die ooit in de code hebben gestaan.',
  },
  'bestand.info': {
    groep: 'bestanden', ernst: 'hoog', aftrek: 12, plafond: 'C',
    titel: 'Een technisch bestand vertelt te veel over je server',
    uitleg: 'Logboeken en testpagina’s laten zien welke software, mappen en soms e-mailadressen of foutmeldingen je site heeft. Handig voor een bouwer, maar ook voor een aanvaller.',
    oplossing: 'Verwijder het bestand of blokkeer de toegang.',
  },
  'bestand.maplijst': {
    groep: 'bestanden', ernst: 'middel', aftrek: 6,
    titel: 'Bezoekers kunnen door mappen op je server bladeren',
    uitleg: 'Iedereen ziet de lijst met alle bestanden in deze map, ook die je nergens hebt gelinkt, zoals facturen of oude documenten.',
    oplossing: 'Zet de mapweergave (directory listing) uit bij je hostingpartij.',
  },
  'bestand.ok': { groep: 'bestanden', ok: true, titel: 'We vonden geen back-ups, wachtwoordbestanden of broncode die openstaan' },

  'toegang.database': {
    groep: 'toegang', ernst: 'hoog', aftrek: 15, plafond: 'D',
    titel: 'De beheerpagina van je database is voor iedereen bereikbaar',
    uitleg: 'Met één geraden of gelekt wachtwoord kan iemand bij alle gegevens van je site.',
    oplossing: 'Verwijder de pagina, of maak hem alleen bereikbaar vanaf je eigen internetadres.',
  },
  'toegang.registratie': {
    groep: 'toegang', ernst: 'middel', aftrek: 5,
    titel: 'Iedereen kan zelf een account aanmaken op je site',
    uitleg: 'Bij een webshop of ledensite is dat de bedoeling. Bij een gewone bedrijfssite niet: veel lekken in plugins werken juist voor wie een gewoon account heeft.',
    oplossing: 'Heb je geen leden of klantaccounts? Zet in WordPress bij Instellingen, Algemeen het vinkje "Iedereen kan registreren" uit.',
  },
  'toegang.namen': {
    groep: 'toegang', ernst: 'middel', aftrek: 5,
    titel: 'De inlognamen van je site zijn op te vragen',
    uitleg: 'Een aanvaller hoeft dan alleen nog je wachtwoord te raden. We noemen de namen niet in dit rapport.',
    oplossing: 'Sluit de openbare gebruikerslijst af en zorg dat elk account een sterk, uniek wachtwoord en tweestapsverificatie heeft.',
  },
  'toegang.xmlrpc': {
    groep: 'toegang', ernst: 'laag', aftrek: 3,
    titel: 'Een oude toegangsdeur van WordPress (XML-RPC) staat open',
    uitleg: 'Via dit bestand kan iemand snel achter elkaar wachtwoorden proberen. De meeste sites gebruiken het niet meer.',
    oplossing: 'Blokkeer xmlrpc.php, tenzij je de WordPress-app of Jetpack gebruikt.',
  },
  'toegang.login': {
    groep: 'toegang', ernst: 'info', aftrek: 1,
    titel: 'Je inlogpagina staat op het standaardadres',
    uitleg: 'Dat is normaal en geen lek. Het betekent wel dat robots er de hele dag wachtwoorden proberen.',
    oplossing: 'Zet tweestapsverificatie aan voor alle beheerders en beperk het aantal inlogpogingen.',
  },
  'formulier.onveilig': {
    groep: 'toegang', ernst: 'hoog', aftrek: 15, plafond: 'D',
    titel: 'Een formulier verstuurt gegevens onbeveiligd',
    uitleg: 'Wat bezoekers in dit formulier invullen, gaat leesbaar over het internet, ook al heeft je site een slotje.',
    oplossing: 'Laat het verzendadres van het formulier met https:// beginnen.',
  },
  'toegang.ok': { groep: 'toegang', ok: true, titel: 'Geen onnodig openstaande beheerpagina’s gevonden' },

  'mail.dkim': {
    groep: 'mail', ernst: 'laag', aftrek: 3,
    titel: 'We vonden geen digitale handtekening onder je mail (DKIM)',
    uitleg: 'DKIM is een digitale handtekening onder je mail. We zochten op de gebruikelijke plekken; gebruikt je mailprovider een eigen naam, dan kunnen we hem gemist hebben.',
    oplossing: 'Zoek in het paneel van je mailprovider naar DKIM, zet het aan en neem het record over in je DNS.',
  },
  'mail.dkim.ok': { groep: 'mail', ok: true, titel: 'Je mail heeft een digitale handtekening (DKIM)' },
  'mail.spf-lang': {
    groep: 'mail', ernst: 'middel', aftrek: 5,
    titel: 'Je mail kan in de spam komen, want de regel voor wie mag mailen is te lang (SPF)',
    uitleg: 'Een SPF-record mag naar hooguit 10 andere adressen verwijzen. Bij meer keuren ontvangers het hele record af, en komt je mail vaker in de spam.',
    oplossing: 'Haal diensten weg die je niet meer gebruikt.',
  },

  'subdomein.wees': {
    groep: 'omgeving', ernst: 'hoog', aftrek: 15, plafond: 'D',
    titel: 'Een subdomein wijst naar een dienst die niet meer bestaat',
    uitleg: 'Als iemand anders die naam bij de dienst claimt, staat zijn pagina op jouw adres. Zo worden nepinlogpagina’s gemaakt die echt lijken.',
    oplossing: 'Verwijder het genoemde CNAME-record uit je DNS.',
  },
  'subdomein.test': {
    groep: 'omgeving', ernst: 'middel', aftrek: 6,
    titel: 'Een test- of oude versie van je site staat openbaar',
    uitleg: 'Testsites worden zelden bijgewerkt en bevatten vaak een kopie van je echte gegevens. Via zo’n vergeten versie komen aanvallers soms ook bij je echte site.',
    oplossing: 'Verwijder de oude versie, of zet er een wachtwoord op.',
  },
  'subdomein.ok': { groep: 'omgeving', ok: true, titel: 'Geen vergeten testsites gevonden op de gebruikelijke adressen' },
  'lijkend.actief': {
    groep: 'omgeving', ernst: 'info', aftrek: 0,
    titel: 'Er bestaan domeinnamen die erg op de jouwe lijken',
    uitleg: 'Vaak is dat toeval of een ander bedrijf met dezelfde naam. Maar oplichters gebruiken zulke namen ook voor nepfacturen. Dit telt niet mee voor je cijfer.',
    oplossing: 'Bekijk de lijst. Herken je een naam niet en lijkt de site op die van jou, waarschuw dan je klanten en meld het bij de registrar.',
  },
  'lijkend.ok': { groep: 'omgeving', ok: true, titel: 'Geen verdacht lijkende domeinnamen gevonden' },
};
