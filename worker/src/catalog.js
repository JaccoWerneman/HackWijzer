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
    titel: 'De HSTS-instructie geldt maar kort',
    uitleg: 'De browser onthoudt de instructie minder dan een half jaar. Daarna is de bezoeker weer even onbeschermd.',
    oplossing: 'Zet max-age op minstens 15552000 (een half jaar), liefst 31536000 (een jaar).',
  },
  'hsts.ok': { groep: 'verbinding', ok: true, titel: 'HSTS staat aan' },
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
    titel: 'Er is geen Content-Security-Policy',
    uitleg: 'Deze instelling vertelt de browser van welke plekken je site scripts mag laden. Lukt het een aanvaller toch een stukje code in je site te krijgen, dan blokkeert de browser het.',
    oplossing: 'Laat je webbouwer een Content-Security-Policy instellen. Begin eenvoudig, bijvoorbeeld met frame-ancestors \'self\'; object-src \'none\'; base-uri \'self\', en breid later uit.',
  },
  'header.csp.ok': { groep: 'headers', ok: true, titel: 'Er is een Content-Security-Policy' },
  'header.frame': {
    groep: 'headers', ernst: 'middel', aftrek: 5,
    titel: 'Je site kan onzichtbaar in een andere site worden geladen',
    uitleg: 'Een kwaadwillende site kan jouw pagina verstopt in een eigen pagina laden en bezoekers zo op knoppen laten klikken die ze niet zien (clickjacking).',
    oplossing: 'Voeg de header X-Frame-Options: SAMEORIGIN toe, of frame-ancestors \'self\' in je Content-Security-Policy.',
  },
  'header.frame.ok': { groep: 'headers', ok: true, titel: 'Je site is beschermd tegen verstopt laden (clickjacking)' },
  'header.xcto': {
    groep: 'headers', ernst: 'laag', aftrek: 4,
    titel: 'De header X-Content-Type-Options ontbreekt',
    uitleg: 'Zonder deze header gaat een browser soms zelf raden wat voor bestand iets is. Daardoor kan een geüpload bestand onbedoeld als code worden uitgevoerd.',
    oplossing: 'Voeg de header X-Content-Type-Options: nosniff toe. Dat is één regel en heeft geen bijwerkingen.',
  },
  'header.xcto.ok': { groep: 'headers', ok: true, titel: 'X-Content-Type-Options staat goed' },
  'header.referrer': {
    groep: 'headers', ernst: 'laag', aftrek: 2,
    titel: 'Er is geen Referrer-Policy',
    uitleg: 'Als een bezoeker op een link naar een andere site klikt, kan het volledige adres van jouw pagina meegestuurd worden, soms met persoonlijke gegevens erin.',
    oplossing: 'Voeg de header Referrer-Policy: strict-origin-when-cross-origin toe.',
  },
  'header.referrer.ok': { groep: 'headers', ok: true, titel: 'Er is een Referrer-Policy' },
  'header.permissions': {
    groep: 'headers', ernst: 'info', aftrek: 1,
    titel: 'Er is geen Permissions-Policy',
    uitleg: 'Hiermee leg je vast dat je site bijvoorbeeld nooit om camera, microfoon of locatie vraagt. Een extra slot op de deur, geen groot gat.',
    oplossing: 'Voeg bijvoorbeeld Permissions-Policy: camera=(), microphone=(), geolocation=() toe.',
  },
  'header.permissions.ok': { groep: 'headers', ok: true, titel: 'Er is een Permissions-Policy' },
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
    titel: 'Er is geen SPF-record voor je domein',
    uitleg: 'SPF vertelt andere mailservers welke servers namens jouw domein mogen mailen. Zonder SPF kan iedereen makkelijker mail versturen die van jou lijkt te komen.',
    oplossing: 'Vraag je mailprovider om het juiste SPF-record en zet dat in je DNS. Mail je niet vanaf dit domein? Gebruik dan v=spf1 -all.',
  },
  'mail.spf.ok': { groep: 'mail', ok: true, titel: 'Er is een SPF-record' },
  'mail.dmarc': {
    groep: 'mail', ernst: 'middel', aftrek: 5,
    titel: 'Er is geen DMARC-record voor je domein',
    uitleg: 'DMARC vertelt ontvangers wat ze moeten doen met nepmail uit jouw naam. Zonder DMARC komt phishing met jouw afzender makkelijker in de inbox van je klanten.',
    oplossing: 'Zet een TXT-record op _dmarc.jouwdomein.nl, bijvoorbeeld v=DMARC1; p=quarantine; rua=mailto:dmarc@jouwdomein.nl. Begin eventueel met p=none om eerst te kijken.',
  },
  'mail.dmarc-zwak': {
    groep: 'mail', ernst: 'laag', aftrek: 2,
    titel: 'DMARC staat aan, maar houdt nepmail nog niet tegen (p=none)',
    uitleg: 'Met p=none wordt nepmail alleen gemeld, niet tegengehouden. Prima om mee te beginnen, maar het beschermt je klanten nog niet.',
    oplossing: 'Zet de regel op p=quarantine of p=reject zodra je zeker weet dat al je eigen mail goed aankomt.',
  },
  'mail.dmarc.ok': { groep: 'mail', ok: true, titel: 'DMARC houdt nepmail tegen' },
  'dns.dnssec': {
    groep: 'mail', ernst: 'laag', aftrek: 3,
    titel: 'DNSSEC staat niet aan',
    uitleg: 'DNSSEC zorgt dat bezoekers niet ongemerkt naar een vals adres kunnen worden gestuurd als ze jouw domeinnaam intypen.',
    oplossing: 'Bij de meeste Nederlandse registrars is DNSSEC één knop in het klantpaneel. Vraag het anders na bij je domeinprovider.',
  },
  'dns.dnssec.ok': { groep: 'mail', ok: true, titel: 'DNSSEC staat aan' },
  'dns.caa': {
    groep: 'mail', ernst: 'info', aftrek: 1,
    titel: 'Er is geen CAA-record',
    uitleg: 'Met een CAA-record leg je vast welke partijen een certificaat voor jouw domein mogen uitgeven. Zo kan een ander er niet zomaar een aanvragen.',
    oplossing: 'Voeg een CAA-record toe, bijvoorbeeld 0 issue "letsencrypt.org" als je certificaat van Let\'s Encrypt komt.',
  },
  'dns.caa.ok': { groep: 'mail', ok: true, titel: 'Er is een CAA-record' },
  'securitytxt': {
    groep: 'mail', ernst: 'info', aftrek: 1,
    titel: 'Er is geen security.txt',
    uitleg: 'Vindt een goedwillende onderzoeker een probleem op je site, dan weet hij met een security.txt-bestand meteen bij wie hij het kan melden.',
    oplossing: 'Zet een bestand op /.well-known/security.txt met een contactadres. Op securitytxt.org kun je er gratis een maken.',
  },
  'securitytxt.ok': { groep: 'mail', ok: true, titel: 'Er is een security.txt' },
};
