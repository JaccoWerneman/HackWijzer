# Hackwijzer

Gratis website-veiligheidscheck in helder Nederlands: vul een webadres in en krijg een cijfer van A tot F.

## Opbouw

| Map | Wat | Draait op |
|---|---|---|
| `web/` | Next.js-site: startpagina, rapport, artikelen, vaste pagina's, API die scans in de wachtrij zet | Vercel |
| `worker/` | Node-worker die scans uit de wachtrij pakt en de passieve scan uitvoert | Render (gratis webdienst) |
| `db/` | SQL voor het schema `hackwijzer` in Supabase | Supabase-project *Verbonden* |

De website scant zelf nooit. Hij zet een rij in `hackwijzer.scans` (status `wacht`) en roept `WORKER_URL/wake` aan. De worker pakt taken via `hackwijzer.claim_scan()` (`FOR UPDATE SKIP LOCKED`) en schrijft cijfer en bevindingen terug. Het rapport op `/rapport/<id>` ververst tot de scan klaar is.

## Database

Hackwijzer staat in een eigen schema `hackwijzer` met een eigen databaserol `hackwijzer_app`, die alleen bij dat schema kan. Beide apps gebruiken alleen `DATABASE_URL`; verhuizen naar een eigen Supabase-project is dus: `db/001_init.sql` daar draaien, wachtwoord zetten, andere URL invullen.

## Lokaal draaien

```bash
# Postgres met db/001_init.sql, dan:
cd worker && npm ci && DATABASE_URL=... PORT=8099 npm start
cd web && npm ci && DATABASE_URL=... WORKER_URL=http://localhost:8099 npm run dev
# Eén scan zonder database:
cd worker && node src/cli.js voorbeeld.nl
# Tests
cd worker && npm test
cd web && npm test
# Ook de tests met database (alleen een lokale wegwerpdatabase):
TEST_DATABASE_URL=... npm test
```

## Volledige check, accounts en bewaking

Staat klaar achter de schakelaar `VERKOOP_AAN`. Zolang die uit staat, zien bezoekers de wachtlijst. Alleen een ingelogde beheerder kan dan `/bestellen` openen.

- **Prijzen en aanbod:** `web/lib/aanbod.ts`, nergens anders.
- **Bestelling:** `/bestellen` maakt klant, website en bestelling (status `open`). `activeerBestelling()` in `web/lib/klant/winkel.ts` geeft toegang. Mollie roept die aan na een betaling; het kan ook met de hand op `/admin?tab=klanten`.
- **Betalen:** via Mollie, in `web/lib/betaling.ts`. Staat aan met `MOLLIE_API_KEY` in Vercel en `db/012_mollie.sql`. Mollie meldt veranderingen bij `/api/betaling?bestelling=<id>`; de stand vragen we altijd zelf op, en alleen als die bestelling bestaat. Bij bewaking per maand geeft de eerste betaling een machtiging en schrijft Mollie daarna elke maand af. `werkIncassosBij()` zorgt dat er precies wordt afgeschreven voor wat loopt, en draait ook mee met de storingscontrole. `betaald_tot` is de betaalde maand, `loopt_tot` ligt 14 dagen later omdat een incasso tijd kost. Terugbetalen doet de beheerder met een knop. Met een `test_`-sleutel kan alleen een ingelogde beheerder afrekenen.
- **Inloggen:** eenmalige link per mail, 30 minuten geldig. Alleen hashes van links en sessies staan in de database.
- **Bewijs van eigendom:** TXT-record op `_hackwijzer.<domein>`, bestand `/.well-known/hackwijzer.txt` of meta-tag in de head (`worker/src/bewijs.js`). De worker controleert dit vlak voor elke check opnieuw. Is het bewijs weg, dan krijgt de klant een mail en een week de tijd (`UITSTEL_DAGEN` in `worker/src/klantwerk.js`, gelijk aan `BEWIJS_UITSTEL_DAGEN` in `web/lib/klant/winkel.ts`). Uitzondering: een eigen website van Hackwijzer kun je alleen rechtstreeks in de database bevestigen met `bewijs_status = 'goed'` en `bewijs_methode = 'beheer'`. Doe dit nooit voor een klant.
- **Check:** `worker/src/diep.js`. Alleen lezen, geen inlogpogingen, nooit de inhoud van gevonden bestanden bewaren. Bronnen voor bekende lekken: `worker/src/lekken.js`. Is een bron niet bereikbaar, dan staat dat in het rapport en telt een punt niet als opgelost.
- **Stappenplan en AI-opdracht:** `web/lib/stappenplan.ts`. Tekst van de gescande site gaat eerst door `veilig()`, zodat een site geen instructies in de AI-opdracht kan zetten.
- **Bewaking:** de worker zet zelf checks klaar voor lopende abonnementen. `web/vercel.json` maakt hem elke ochtend wakker. Mislukt een check, dan probeert de worker het na een uur en na een dag nog eens; daarna krijgt de klant een mail (`verwerkChecks()` in `worker/src/klantwerk.js`). Kolommen: `db/015_reparaties.sql`.
- **Verlengen:** een jaar bestellen kan in de laatste 30 dagen. De nieuwe periode sluit aan op de oude. Elke bestelling onthoudt zijn eigen periode, zodat ongedaan maken alleen die periode weghaalt.

- **Waarschuwingen tussendoor:** `worker/src/bewaking.js`, alleen bij een lopend abonnement. Online elke 10 minuten (melding na 3 mislukte pogingen), certificaat, domeinnaam (`worker/src/rdap.js`) en nieuwe lekken twee keer per dag. Elke gebeurtenis is één rij in `meldingen`; daardoor gaat er nooit twee keer dezelfde mail uit. Een lek is pas nieuw als het niet in `meta.lek_ids` van de laatste volledige check staat. Tests met database: `TEST_DATABASE_URL=... npm test`.
- **Hackalarm:** `worker/src/hackalarm.js`. Twee keer per dag de voorpagina, bezocht alsof je uit Google komt, vergeleken met `bewaking.basis` (de stand bij het begin). Pas na twee keer kijken een melding. Klikt de klant op "Dit klopt", dan komt de sleutel in `bewaking.goedgekeurd`. Met `WEBRISK_KEY` bij de worker kijken we ook of Google de site als gevaarlijk ziet (Web Risk, 100.000 opvragingen per maand gratis). Dat mag nooit geld kosten: `controleerGoogle` doet er hooguit één per 65 seconden (ca. 41.000 per maand), en in Google-project `hackwijzer` staat de limiet op 1 per minuut en alle andere Web Risk-methodes op 0. Zet die limieten niet hoger. Gebruik nooit de Safe Browsing API: die is niet voor commercieel gebruik.
- **Verbruik:** `worker/src/verbruik.js` telt Google-controles en mails per dag in `hackwijzer.verbruik` (`db/009_verbruik.sql`). Te zien op `/admin?tab=verbruik`. Bij 90% van een gratis grens gaat er één mail naar `BEHEER_MAIL` (standaard info@hackwijzer.nl). Bij 40.000 Google-controles in een maand pauzeert alleen die controle, tot de volgende maand. Kan de worker niet tellen, dan vraagt hij Google niets. De grenzen staan ook in `web/lib/verbruik.ts`; houd ze gelijk.
- **Nepsite-alarm:** één keer per dag dezelfde lijst lijkende namen als in de volledige check. Alleen namen die eerder zijn bekeken en toen niet bestonden, geven een melding.
- **Gratis eerste maand:** `startProefmaand()` in `web/lib/klant/winkel.ts` maakt bij de eerste check een abonnement met `proef = true`. Eén keer per website; het stopt vanzelf en de klant krijgt vijf dagen ervoor een mail.
- **Voorproefje in het gratis rapport:** `voorproef()` in `worker/src/onderdelen.js`. Alleen aantallen, nooit namen van plugins: iedereen kan elke site gratis scannen.
- **Wakker blijven:** de gratis Render-dienst slaapt na 15 minuten. Zolang er een abonnement loopt, houdt de worker zichzelf wakker via `RENDER_EXTERNAL_URL` (zet Render zelf). Dat past net in de 750 gratis uren per maand, als er geen andere gratis dienst in dezelfde workspace draait. Neem een betaalde dienst zodra er klanten zijn.
- **Rapport met eigen logo:** per klant aan te zetten op `/admin?tab=klanten`. De klant stelt naam en logo in op `/account/huisstijl` en vindt per website de knop "Rapport voor je klant".

Aanzetten: draai `db/006_klanten.sql`, `db/007_bewaking.sql`, `db/008_uitbreiding.sql`, `db/009_verbruik.sql`, `db/010_storing.sql`, `db/012_mollie.sql` en `db/015_reparaties.sql`, zet `RESEND_API_KEY` en `MAIL_VAN` in Vercel en Render, zet `MOLLIE_API_KEY` in Vercel en zet `VERKOOP_AAN=1`. Rapporten van volledige checks staan alleen in het account, nooit op `/rapport/<id>`.

## Gratis maandelijkse herscan

Onder een rapport kan een bezoeker zich aanmelden (`web/lib/herscan.ts`, tabel uit `db/013_herscan.sql`). Pas na een klik in de bevestigingsmail gaat het lopen. De worker (`worker/src/herscan.js`) doet elke maand de gewone gratis scan (type `herscan`) en mailt alleen als het cijfer verandert. Een lager cijfer kijkt hij een dag later eerst na. Zijn er vandaag al 70 mails verstuurd, dan wacht de rest tot morgen, zodat er ruimte blijft voor inloglinks (`MAIL_LAAG` en `MAIL_INLOG` in `web/lib/mail.ts`). Afmelden verwijdert de rij en ook de aanmelding op de wachtlijst voor dezelfde site. Weigert een mailserver het adres, dan stopt de herscan vanzelf.

Aanzetten: draai `db/013_herscan.sql`. Zonder die tabel of zonder `RESEND_API_KEY` is het blok onder het rapport er niet.

## Grenzen van de gratis scan

Alleen poort 80/443, hooguit ~10 verzoeken, geen interne IP-adressen (ook niet na doorverwijzingen), max 10 scans per IP per uur en 50 per dag, 1 nieuwe scan per webadres per uur, 20 per uur voor een hoofddomein met alle subdomeinen, hooguit 60 wachtende scans en 1000 per dag van iedereen samen (`web/lib/nieuwe-scan.ts`; bij 500 krijgt Beheer een storingsmail), blocklist voor domeinen die bezwaar maken (met alle subdomeinen, `blokkade` in `worker/src` en `web/lib`), rapporten 90 dagen bewaard en `noindex`.

Alles wat de html van een vreemde site leest, draait in een aparte draad met een harde tijdgrens (`worker/src/draad.js`). Loopt een pagina vast, dan stopt alleen die draad. Lees tags altijd met `tags()` uit `worker/src/html.js` en nooit met een patroon als `/<meta[^>]*name=/` over een hele pagina: een expres gemaakte pagina laat zo'n patroon minutenlang rekenen. `worker/test/html.test.js` bewaakt dat.

Een foutpagina, een wachtwoordscherm of een controle van een firewall krijgt geen cijfer maar uitleg (`geenEchtePagina()` in `worker/src/scan.js`). Laat de site ons niet binnen (`weigering()`), dan komt er een beperkt rapport: certificaat, versleuteling, mail en DNS (`meta.beperkt`, `web/app/rapport/[id]/Beperkt.tsx`). Zo'n scan houdt status `mislukt`, zodat hij nergens als uitslag telt. De volledige check geeft in dat geval wel gewoon een foutmelding. Bij een subdomein kijken we voor mail en DNS ook naar het hoofddomein.

## Rem op robots

`web/lib/rem.ts`. Gebruik voor elke nieuwe actie die een vreemde kan uitvoeren `neemPoging()`: die kijkt en telt in één beurt. Eerst tellen en later opschrijven werkt niet, want honderd verzoeken tegelijk komen er dan allemaal door. Zet naast een grens per IP-adres altijd een grens voor iedereen samen (of per e-mailadres), want een aanvaller heeft veel IP-adressen. Mails met een grens (`grens: MAIL_LAAG` of `MAIL_INLOG` bij `stuurMail`) reserveren hun plek in de daglimiet voordat ze weggaan.

## Wachtlijst

`web/lib/wachtlijst.ts`. Na `db/014_wachtlijst_en_volgorde.sql` krijgt iedereen die zich aanmeldt een bevestigingsmail; wie niet klikt, wordt na 7 dagen gewist. Rijen zonder `token` zijn van voor dat script. Datzelfde script laat checks van klanten voorgaan in de wachtrij.

## Badge

`/api/badge/<host>` geeft een SVG-badge, `/badge/<host>` is de pagina erachter en `/badge` legt hem uit. Alleen een A of B uit een scan van hooguit 90 dagen oud wordt getoond; anders is de badge een neutrale link naar de gratis check. De code staat in `web/lib/badge.ts` (database) en `web/lib/badge-beeld.ts` (plaatje en plakcode). Laat `rel="nofollow"` in de plakcode staan: Google ziet volgbare widgetlinks al snel als linkspam.

## Beheer (`/admin`)

Inloggen met e-mail en wachtwoord, daarna altijd een code uit een authenticator-app (TOTP). Onderdelen: overzicht, scans (annuleren, opnieuw, verwijderen), blokkeerlijst, beveiliging (reservecodes, sessies, wachtwoord) en logboek.

Eerste keer: draai `db/003_beheer.sql`, zet `ADMIN_SECRET` in Vercel, ga naar `/admin` en vul die waarde in als instelcode. Daarna koppel je de app en bewaar je de reservecodes. Wachtwoorden staan als scrypt-hash in de database, het app-geheim versleuteld met `ADMIN_SECRET`. Na 5 foute wachtwoorden per kwartier (10 per IP) of 5 foute codes per poging is het even op slot.

Extra beheerders: bij Beveiliging maak je met een code uit je app een eenmalige uitnodigingslink (3 dagen geldig, `db/005_uitnodigingen.sql`). Die stuur je zelf door; de ander kiest een eigen wachtwoord en app.

Telefoon en reservecodes kwijt? Zet in de database `totp_aan = false, totp_geheim = null` voor die beheerder; bij de volgende keer inloggen koppel je opnieuw.

### Storingen, testbestellingen en bewaking

- **Storingsmail:** `web/lib/storing.ts`, aangeroepen via `/api/storing`. De site doet deze controle en niet de worker, want een worker die stilvalt kan geen mail sturen. De wekker staat in de database (`db/011_wekker.sql`, pg_cron elke tien minuten); Vercel doet het als reserve één keer per dag. De worker zet elke minuut een levensteken in `hartslag`. Per storing gaat er één mail uit en één als het voorbij is, naar `BEHEER_MAIL` (standaard info@hackwijzer.nl). Ligt Resend er zelf uit, dan komt de mail pas als dat weer werkt; de storing staat wel meteen in Beheer.
- **Mails die niet aankomen:** staat aan sinds 23 december 2026. Opnieuw instellen: maak in Resend een webhook naar `https://hackwijzer.nl/api/resend` met `email.bounced`, `email.failed`, `email.suppressed` en `email.complained`, en zet het geheim als `RESEND_WEBHOOK_SECRET` in Vercel. Zonder dat geheim zien we alleen mails die Resend meteen weigert.
- **Testbestellingen:** `bestellingen.test`. Bestellen terwijl je bij Beheer bent ingelogd geeft vanzelf een test. Tests en met de hand gegeven abonnementen tellen niet mee in de omzet en de abonnementen.
- **Tabblad Bewaking:** `web/app/admin/Bewaking.tsx`, alleen lezen. Verander je in `worker/src/bewaking.js` hoe vaak er wordt gekeken, pas dan ook de grenzen daar aan.

Draai eerst `db/010_storing.sql`, zet dan de site live en draai daarna `db/011_wekker.sql`.

## Bezoekers meten

Het tabblad Bezoekers in `/admin` leest `hackwijzer.bezoeken` (`db/004_bezoeken.sql`). `components/BezoekTeller.tsx` meldt elke pagina bij `/api/bezoek`; `lib/bezoek.ts` telt zonder cookies met een code die elke dag wisselt, en `lib/bronnen.ts` herkent de bron. Rapport-id's en gescande sites komen nooit in de telling. Zonder de tabel werkt de site gewoon door en wordt er niets geteld. Verander je wat er gemeten wordt, pas dan ook `/privacy` aan.

## Contactformulier

`/contact` stuurt een mail naar `SITE.email` met het adres van de bezoeker als antwoordadres (`web/app/contact/actions.ts`). Het bericht komt niet in de database; in `audit_log` staat alleen het onderwerp (actie `contact`). Tegen spam: een onzichtbaar veld, 5 berichten per uur per IP-adres en 40 per dag in totaal. Zonder `RESEND_API_KEY` ziet de bezoeker een foutmelding met het mailadres.

## Teksten

Uitleg en oplossing per bevinding staan in `worker/src/catalog.js`. Artikelen staan in `web/lib/articles.tsx`.
