---
name: hackwijzer-blog
description: Hackwijzer: wekelijks (dinsdag 10:00) een nieuw of verbeterd blogartikel dat lezers naar de gratis scan en de betaalde check leidt
---

# CLOUD (19 december 2026): gaat vóór alles hieronder

Deze taak draait elke dinsdag om 10:00 (Amsterdamse tijd) als geplande cloudtaak, zonder dat iemand meekijkt. Stel geen vragen, maak verstandige keuzes en meld ze.

- **Repository:** `JaccoWerneman/hackwijzer` (privé). Staat de kloon er niet, voeg hem toe met `add_repo` (owner `JaccoWerneman`, repo `hackwijzer`, access `push`) en kloon hem zoals die tool zegt. Begin op `main`: `git fetch --depth=50 origin main` en `git merge --ff-only origin/main`. Noteer `git status --short`.
- **Opbouw:** `web/` = Next.js op Vercel (main gaat automatisch live), `worker/` = scan-worker op Render, `db/` = Supabase-schema. De Blog Agent werkt alleen in `web/lib/articles.tsx` en `scripts/` (blog-log, onderwerpen, zoekwoorden). Kom niet aan worker/, db/, web/app/api/, prijzen, de scan of het rapport.
- **Search Console:** zodra de SEO Agent data heeft, staat die in `scripts/resultaten.md` (van de SEO Agent; nooit zelf wijzigen). Ontbreekt het bestand of is het ouder dan 6 weken: ga zonder verder en noem het.
- **Netwerk en bronnen:** WebFetch is geen eigen tool. Zoeken met WebSearch; een pagina openen met de web-fetch agent (Agent-tool, subagent_type "web-fetch"; vraag de passage letterlijk). Kun je een bron niet openen, gebruik de bewering niet. Google-suggesties via curl naar suggestqueries.google.com.
- **Zuinig met tokens:** volg `/mnt/project-files/blog/acties-andere-agents.md` (site-naam in de actietabellen: "Hackwijzer"). Tweede lezer en ophaalwerk via de Agent-tool met model "sonnet"; geen Semrush; hooguit 3 concurrentiepagina's per kandidaat.
- **Vastleggen en live zetten:** alleen als `python3 scripts/check-blog.py --build` eindigt met "geen problemen" (eerst `cd web && npm ci`) en de tweede lezer akkoord is. Stage alleen je eigen bestanden (`git add -- <paden>`), commit `Nieuw blog: <titel>` of `Blog verbeterd: <titel>`, push met `git -c push.negotiate=true push origin HEAD:main`. Geweigerd omdat main veranderde: fetch, `git rebase origin/main` (alleen je eigen commit), controle opnieuw, één keer opnieuw pushen. Nooit force-pushen. Controleer na ±3 minuten dat de nieuwe pagina op https://hackwijzer.nl/artikelen/<slug> status 200 geeft.
- **Status, ook als het misgaat:** voeg altijd één regel toe aan `/mnt/project-files/blog/resultaten-blog.md` (taak "Hackwijzer", Resultaat begint met GELUKT, NIETS of MISLUKT).
- **Melden:** kort bericht in het Nederlands; pushmelding (PushNotification) alleen als er iets misging of Jacco iets moet doen.

## Eerste runs na de lancering (19 december 2026)
De 4 doelpagina's van thema 2 t/m 5 staan live, maar zijn met 540 tot 680 woorden nog geen sterke hoofdartikelen. Doe daarom eerst, één per dinsdag, een **verbeterrun** per doelpagina tot pijlerniveau (1400 tot 2000 woorden, alle zoekwoorden van het thema gedekt of bewust doorverwezen, per probleem wat/waarom/wat te doen, bronnen, interne links naar de andere doelpagina's en naar de scan op `/`). Volgorde: `website-gehackt-controleren`, `kosten-website-beveiligen-mkb`, `meest-voorkomende-website-lekken`, `ssl-certificaat-en-https-uitleg`. Daarna wekelijks een nieuw artikel uit `scripts/zoekwoorden.md`. Zie ook `/mnt/project-files/hackwijzer/lancering-4-artikelen.md` voor wat er per doelpagina in moet.

## Opfrisronde (akkoord Jacco 21-12-2026)
Zodra `web/components/artikel.tsx` op main staat, worden de 9 bestaande artikelen één voor één opgefrist volgens "Levendig schrijven" (§2) en de Onderdelen (§8). Dat gebeurt in de projectthread "Hackwijzer-blogs aantrekkelijker maken", niet in de wekelijkse run: die schrijft gewoon een nieuw artikel.

# Werkwijze Blog Agent: Hackwijzer (hackwijzer.nl)

Opgesteld 19 december 2026 op basis van de antwoorden van Jacco en de bestaande werkwijzen (scripts/werkwijze-blog.md in schrobpas, thuisrendement en Be-Loved). Live sinds 19 december 2026.

## 0. Wat Hackwijzer is (alleen dit mag je erover beweren)
- Een website waar je een webadres (URL) invult en een veiligheidsrapport krijgt met een cijfer van A tot en met F, in helder Nederlands.
- Voor kleine ondernemers, zzp'ers, verenigingen en particulieren zonder IT-kennis.
- De scan is gratis. Daarnaast (zodra live, controleer altijd de echte prijzen op de site): een eenmalige check (ca. €39), een abonnement (ca. €9 tot €15 per maand) en een pakket voor webbouwers. Noem nooit een prijs die niet op de site staat.
- Geen affiliate: nooit links naar hostingpartijen, beveiligingsplugins of tools met een vergoeding. Een gratis, onafhankelijke tool noemen mag als die de lezer echt helpt.
- Beweer nooit dat Hackwijzer een site "veilig maakt", "hackers tegenhoudt" of iets garandeert. Hackwijzer laat zien wat er beter kan en legt uit hoe.
- Noem geen aantallen scans of klanten tenzij ze in Supabase staan en Jacco ze openbaar wil.
- Concurrenten: Internet.nl, ScanZeker.nl, MDN Observatory, SSL Labs, Sucuri SiteCheck. Je mag ze eerlijk vergelijken (wat ze goed doen, wat ze niet uitleggen), nooit afkraken.
- Bestaande pagina's (stand 19-12-2026): `/` (startpagina met de scan), `/artikelen`, `/scanner` (uitleg over de scanner), `/over`, `/contact`, `/privacy`, `/voorwaarden`. Er is nog **geen** prijs- of pakketpagina: de betaalde check en het abonnement bestaan nog niet. Zolang dat zo is, verwijs je voor "dit wil ik laten oplossen of laten bewaken" naar `/contact` ("laat het ons weten") en noem je geen prijzen. Komt er een pagina bij (bv. `/pakketten`), gebruik die dan.

## 1. Doel van elke run (in deze volgorde)
1. **Doorleiden:** de lezer doet een gratis scan van zijn eigen site. Elk artikel eindigt met een logische stap naar de scan, en waar het past naar de betaalde check (bij "ik weet niet hoe ik dit oplos") of het abonnement (bij "dit wil ik blijven bewaken"). Webbouwers krijgen het pakket voor webbouwers.
2. **Zichtbaarheid in Google en in AI-antwoorden** op vragen die echt gesteld worden.
3. **Clusters bouwen** rond de 5 thema's van de zoekwoordenlijst, met sterke interne links.

## 2. Toon en schrijfregels
- Rustig, eerlijk en behulpzaam, als een slimme buurman. Geen angst aanjagen, geen "je wordt morgen gehackt", geen hoofdletters of uitroeptekens voor effect.
- Altijd je/jij. Korte zinnen (B1). Geen onverklaard vakjargon: leg een vakterm de eerste keer in één zin uit, bv. "een SSL-certificaat (het slotje in je browser, dat zorgt dat gegevens versleuteld worden verstuurd)".
- **Bij elk probleem drie dingen:** wat het is, waarom het belangrijk is (wat kan er concreet misgaan) en wat je eraan kunt doen (stappen, of "vraag je webbouwer dit: ...").
- Geef waar het kan een kant-en-klare zin die de lezer naar zijn webbouwer of hostingpartij kan sturen. Dat is een sterk onderscheid met de concurrenten.
- Na de opening (hooguit 3 zinnen) geeft het blok Kort antwoord meteen het antwoord, met het zoekwoord in de eerste zin.
- AI-zichtbaarheid (akkoord Jacco 2-12-2026): minstens de helft van de H2's als zoekvraag met direct antwoord eronder; minstens één feit of cijfer met bron en jaartal; bij een verbeterrun "Bijgewerkt op" en dateModified.
- Lengte naar zoekintentie, meestal 900 tot 1500 woorden, nooit opvulling. Geen emoji, geen "ultiem", geen verkooppraat.
- Geen stap-voor-stap hackinstructies, geen uitleg hoe je andermans site aanvalt. Leg alleen uit hoe je je eigen site controleert en beschermt.

### Levendig schrijven (Jacco, 21-12-2026: de blogs voelden "saai en leeg")
- **Opening:** 2 of 3 zinnen met een herkenbare situatie ("Een klant belt: als ik op jullie site klik, kom ik bij een casino uit."). Nooit "In dit artikel lees je...". Een bedacht voorbeeld mag, maar breng het nooit als echte klant of waargebeurd.
- **Kort antwoord:** direct na de opening, met het zoekwoord erin: 1 of 2 zinnen antwoord, daarna hooguit 3 stappen.
- **Korte stukken:** hooguit 3 zinnen of 50 woorden per alinea. Na 2 alinea's komt er iets anders: stappen, kaartjes, een vergelijking, een tabel, een voorbeeld of een bericht.
- **Beeld:** per artikel minstens 2 visuele onderdelen die iets uitleggen (zie Onderdelen in §8), nooit alleen versiering.
- **Voorbeelden:** minstens 2 herkenbare voorbeelden (bakker, sportclub, webshop). Vergelijk techniek met iets alledaags, maar gebruik per begrip één vergelijking.
- **Afwisseling:** kijk naar de openingen en cijfers van de laatste 3 artikelen en herhaal ze niet. De Patchstack-cijfers (91 procent, 11.334) en het CBS-cijfer (60 procent) staan al in meerdere artikelen: kies iets anders of link ernaar.
- **Lengte:** liever 1200 sterke woorden dan 2000. Schrap wat een ander artikel al uitlegt en link daarheen.

## 3. Doelgroepen en zoekintentie
- **Kleine ondernemer / zzp'er** met een WordPress- of Wix-site of webshop: wil weten of zijn site veilig is en wat te doen. Sterkste conversie (check, abonnement).
- **Vereniging / stichting:** vrijwilliger beheert de site, weinig kennis, wil een eenvoudig lijstje. Conversie: scan, abonnement.
- **Particulier** met eigen site of blog. Conversie: scan.
- **Webbouwer** die klanten iets wil laten zien. Conversie: webbouwerspakket.
- Let op: zoekopdrachten als "website checken op echtheid/betrouwbaarheid/fraude" gaan over webshops controleren vóór je iets koopt. Dat is een andere vraag dan Hackwijzer beantwoordt. Schrijf daar alleen over als het artikel eerlijk zegt wat de scan wel en niet doet (een veiligheidsrapport is geen betrouwbaarheidskeurmerk).

## 4. Onderwerpen kiezen
- **Basis is Jacco's lijst van 40 zoekwoorden in 5 thema's:** `scripts/zoekwoorden.md`. Elk thema heeft een doelpagina (pijler): thema 1 = de startpagina met de scan (/), thema 2 = /artikelen/website-gehackt-controleren, thema 3 = /artikelen/ssl-certificaat-en-https-uitleg, thema 4 = /artikelen/meest-voorkomende-website-lekken, thema 5 = /artikelen/kosten-website-beveiligen-mkb (en /pakketten). Andere artikelen in een thema linken naar die doelpagina, en de doelpagina linkt terug. Thema 1-artikelen linken altijd naar de startpagina; de Blog Agent schrijft de startpagina zelf niet.
- Zet na publicatie in zoekwoorden.md achter het gebruikte zoekwoord de slug. Let op de overlapnotities onderaan dat bestand.
- Volgorde van kiezen (na de signalen van SEO en Maintenance, zie §7):
  1. Een thema zonder doelpagina krijgt eerst zijn doelpagina (bij de lancering gedaan: thema 2 t/m 5).
  2. Daarna het zoekwoord uit de lijst met de meeste vraag (Google-suggesties) en de hoogste haalbaarheid, dat een gat vult in een cluster dat al een pijler heeft.
  3. Actualiteit: een groot lek of een nieuwe regel (bv. NIS2/Cyberbeveiligingswet, een WordPress-lek) dat kleine ondernemers raakt, mits je bronnen kunt openen. Liever een bestaand artikel bijwerken dan een nieuwsartikel.
- **Scoor 1 tot 5** op zoekvraag, haalbaarheid (kunnen we boven de concurrenten uitkomen), conversie (kans op scan of check), timing en aansluiting op bestaande artikelen. Zoekvraag en haalbaarheid tellen dubbel; conversie telt zwaarder dan bij Schrobpas, omdat Hackwijzer een betaald product heeft.
- **Vraag meten:** `curl -s "https://suggestqueries.google.com/complete/search?client=firefox&hl=nl&gl=nl&q=<term>"` met varianten ("<term> check", "<term> gratis", "hoe <term>", "<term> wordpress", "<term> en nu"). Voorbeelden uit een test op 19-12: "is mijn website veilig", "website gehackt en nu", "website gehackt check", "ssl certificaat verlopen", "security headers check", "website checken op veiligheid". Mensen typen vaak kortere varianten dan de lijst; kies de vorm met de meeste suggesties als hoofdzoekwoord.
- **Concurrentie:** open hooguit 3 pagina's van de top 5. Wat missen ze? Vaak: uitleg in gewone taal, wat je concreet tegen je webbouwer zegt, prioriteit (wat eerst), Nederlandse situatie.
- Elk zoekwoord uit de lijst krijgt maar één artikel. Afgevallen kandidaten gaan met score in `scripts/onderwerpen.md` (alleen de Blog Agent schrijft dat bestand).
- Check dubbele onderwerpen met `grep -i "<kernwoord>" /mnt/project-files/onderwerpen-alle-sites.md` en voeg na publicatie onder een nieuwe kop "## Hackwijzer" één regel toe.

## 5. Feiten en bronnen
- Open elke pagina waar je een feit, cijfer, datum of regel vandaan haalt. Een zoekresultaat is geen bron. Kun je een bron niet openen, gebruik de bewering dan niet.
- Voorkeursbronnen: NCSC (ncsc.nl), Digital Trust Center (digitaltrustcenter.nl), Autoriteit Persoonsgegevens, Internet.nl/Platform Internetstandaarden, CBS (cybercrime-cijfers), Politie, Fraudehelpdesk, Rijksoverheid, MDN, OWASP, Let's Encrypt.
- Leg technische dingen correct uit (HTTPS, HSTS, security headers, SPF/DKIM/DMARC, updates, back-ups). Twijfel je, laat het weg.
- Verzin niets: geen cijfers, ervaringsverhalen of klantcases. "Stand: <maand jaar>" bij snel veranderende zaken.

## 6. Tweede lezer (verplicht vóór publicatie)
Agent-tool, general-purpose, model "sonnet". Geef: pad van het artikel, zoekwoord, korte samenvatting van de 2 sterkste concurrenten. Opdracht: "Beoordeel streng van 1 tot 5 op: (a) begint het met een herkenbare situatie en geeft het blok Kort antwoord direct daarna antwoord, (b) biedt het meer dan beide concurrenten (noem wat), (c) heeft elk feit een bron of duidelijke uitleg en is de techniek juist, (d) begrijpt iemand zonder IT-kennis elke zin; is elk vakwoord uitgelegd en staat bij elk probleem waarom het ertoe doet en wat je doet, (e) is de toon rustig en eerlijk, zonder angst aanjagen of verkooppraat, en is de stap naar de scan of check logisch, (f) leest het levendig: korte alinea's, genoeg afwisseling en voorbeelden, geen lappen tekst. Geef bij afkeuring de exacte zinnen die anders moeten."
- Alle punten 4 of hoger: publiceren. Hooguit 2 rondes. Daarna alleen nog toon/stijl: zelf verwerken en publiceren. Gaat het om feiten of techniek: niet publiceren, concept in `/mnt/project-files/blog/concepten/hackwijzer-<slug>-<datum>.md` met notitie wat nog moet.

## 7. Begin van de run en samenwerking
- `git status --short` noteren; bestanden die al gewijzigd zijn, zijn van Jacco.
- Lees zuinig (zie `/mnt/project-files/blog/acties-andere-agents.md`): blog-log kop + laatste 15 regels, `scripts/resultaten.md` (van de SEO Agent, zodra er Search Console-data is), open acties voor "Hackwijzer" in seo/acties.md, en "Voor Blog Agent" in maintenance/onderhoud.md en seo/weekcheck.md.
- Soort run: wisselen tussen nieuw en verbeteren zoals bij Schrobpas, maar **de eerste 3 maanden na lancering vooral nieuwe artikelen** (eerst elk thema een pijler), tenzij een signaal een verbeterrun vraagt.
- Conversie en Linkbuilding doen nog niet mee bij Hackwijzer.

## 8. Technische uitvoering
- **Artikelen staan in `web/lib/articles.tsx`**, als objecten in de lijst `ARTICLES`: `slug`, `titel` (h1, en titel voor Google tenzij `seotitel`), `seotitel` (optioneel, max 50 tekens, want " | Hackwijzer" komt erachter), `kort` (korte naam voor kaarten/menu), `omschrijving` (metabeschrijving, 110-160 tekens), `bijgewerkt` (tekst, bv. '22 december 2026'), `iso` (dezelfde datum als JJJJ-MM-DD; voedt dateModified en de sitemap), `gepubliceerd` (JJJJ-MM-DD van de eerste publicatie; zet dit bij elk nieuw artikel), `thema` (VERPLICHT: 'testen', 'gehackt', 'slotje', 'lekken', 'kosten', 'wordpress', 'mail', 'instellingen' of 'domein'; bepaalt het label, de kleuren en de illustratie in de kop, op `/artikelen` en bij "Lees ook". Een nieuw thema kan alleen in `web/lib/themas.tsx`), `inhoud` (JSX). De leestijd (woorden / 220, naar boven afgerond) en de kop met illustratie komen er automatisch bij; `website-gehackt-controleren` staat vast uitgelicht bovenaan `/artikelen`. Nieuwe artikelen zet je bovenaan de lijst. De artikelpagina, `/artikelen`, de sitemap en het scanblok onderaan komen er automatisch bij.
- Opmaak zoals de bestaande artikelen: begin met de opening (`<p>`), dan `<p className="short"><strong>Kort antwoord:</strong> ...</p>`, dan `<h2>`-tussenkoppen (minstens de helft als vraag), `<p>`, `<ul>`/`<ol>`, waar nuttig `<table>` en `<div className="notice"><p><strong>Goed om te weten:</strong> ...</p></div>`. Interne links met `<Link href="/artikelen/<slug>">` en naar de scan met `<Scan />` (staat bovenin het bestand). Externe links `<a href="https://..." rel="noopener">`. In JSX: `&apos;` voor ' en `&quot;` voor " in tekst. Geen eigen h1, geen scanblok (komt automatisch).
- **Onderdelen voor in de artikelen** (staan in `web/components/artikel.tsx`, met voorbeelden bovenin dat bestand). Importeer ze bovenaan `web/lib/articles.tsx` met `import { Opening, KortAntwoord, Kaartjes, Stappen, Vergelijk, Bericht, Uitslag, ScanHalverwege } from '@/components/artikel';`. Alle tekstvelden mogen links en vetgedrukte tekst bevatten.
  - `<Opening>`: eerste alinea, iets groter, met een herkenbare situatie.
  - `<KortAntwoord stappen={[...]}>tekst</KortAntwoord>`: groen blok "Kort antwoord" met maximaal 3 genummerde stappen. Vervangt de oude `<p className="short">`.
  - `<Kaartjes items={[{ icoon, titel, tekst }]} />`: kaartjes met icoon (2 naast elkaar). Iconen: slot, waarschuwing, zoeken, persoon, mail, update, server, code, euro, schild, doorsturen, stekker.
  - `<Stappen items={[{ titel, tekst }]} />`: grote genummerde stappen onder elkaar.
  - `<Vergelijk links={{ titel, tekst }} rechts={{ titel, tekst }} bijschrift="..." />`: twee browservensters, links rustig, rechts rood.
  - `<Bericht onderwerp="...">tekst</Bericht>`: bericht voor de webbouwer als mailtje, met knop "Kopieer bericht".
  - `<Uitslag cijfer="D" tekst="..." />`: gekleurd cijfer A tot F met uitleg.
  - `<ScanHalverwege />` (of met eigen zin tussen de tags): compact scanblok halverwege. Hooguit één per artikel; het scanblok onderaan komt er altijd vanzelf bij.
  - De bestaande classes `toc` (inhoudsopgave, wordt vanzelf inklapbaar), `short` en `notice` blijven werken.
- Gebruik de onderdelen waar ze de lezer helpen: `KortAntwoord` in plaats van de oude `short`-alinea en `ScanHalverwege` één keer halverwege. Bouw geen eigen onderdelen; ontbreekt iets, meld het.
- Verbeterrun: slug blijft gelijk, `bijgewerkt` en `iso` op vandaag.
- **Controleren:** `cd web && npm ci` (eenmalig per run), daarna `python3 scripts/check-blog.py --build` tot "geen problemen" (controleert velden, lengtes, interne links, typecheck en build). `--links` toont inkomende links en woorden per artikel. Een "let op"-regel is geen fout, maar los hem op als het in je artikel zit.
- Interne links: na een nieuw artikel 2 tot 3 bestaande artikelen laten verwijzen (andere ankertekst per artikel), met voorrang voor de doelpagina van het thema.
- Links naar Jacco's andere sites: geen; Hackwijzer staat thematisch los.

## 9. Afronden en melden
- Logregel in `scripts/blog-log.md` (zoekwoord, thema, waarom met cijfers, 2 afgevallen kandidaten, open punten, <400 tekens).
- Statusregel in `/mnt/project-files/blog/resultaten-blog.md` (GELUKT / NIETS / MISLUKT), ook bij falen.
- Kort bericht aan Jacco in het Nederlands; pushmelding alleen als er iets misging of Jacco iets moet doen.
