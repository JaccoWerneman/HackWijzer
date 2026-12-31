import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { verkoopAan } from '@/lib/aanbod';

export const metadata: Metadata = {
  title: 'Zo werkt de scanner: wat we wel en niet checken',
  description: 'De Hackwijzer-scanner kijkt alleen naar wat iedere bezoeker ziet. Lees wat we controleren, hoe we het cijfer berekenen en hoe je je domein laat uitsluiten.',
  alternates: { canonical: '/scanner' },
};

const rows: [string, string, string?][] = [
  ['Certificaat', 'Is het geldig, past het bij het adres, stuurt je server het compleet mee en is het nog minstens 3 weken geldig? Bij certificaten die maar kort meegaan, letten we op minder dagen.', '/artikelen/ssl-certificaat-en-https-uitleg'],
  ['Versleuteling', 'Biedt de server nog verouderde versies aan (TLS 1.0 of 1.1) en staat TLS 1.3 aan?', '/artikelen/ssl-certificaat-en-https-uitleg#oude-versleuteling'],
  ['Doorsturen naar https', 'Gaat http:// netjes naar https://, en staat HSTS aan?', '/artikelen/ssl-certificaat-en-https-uitleg#hsts'],
  ['Met en zonder www', 'Heeft de andere variant (met of zonder www) ook een geldig certificaat, en komt die uit op hetzelfde adres? Alleen bij een kaal domein of www, niet bij andere subdomeinen.', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig'],
  ['Beveiligingsinstellingen', 'Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy en Permissions-Policy', '/artikelen/security-headers-uitleg'],
  ['Cookies', 'Hebben de cookies van de homepage de vlaggen Secure, HttpOnly en SameSite?', '/artikelen/security-headers-uitleg#cookies'],
  ['Verouderde software', 'Versies van server, PHP, WordPress en jQuery die zichtbaar zijn, vergeleken met bekende versielijsten', '/artikelen/wordpress-website-beveiligen'],
  ['Gemengde inhoud', 'Laadt de beveiligde homepage nog onderdelen via http://?', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig'],
  ['E-mail en domein', 'Openbare DNS-gegevens: SPF, DMARC, DNSSEC en CAA', '/artikelen/spf-dkim-dmarc-uitleg'],
  ['Contactpunt', 'Is er een security.txt? Dat is een bestand waarin staat waar iemand een lek kan melden.', '/artikelen/dnssec-en-caa-uitleg#securitytxt'],
];

export default function Page() {
  return (
    <div className="wrap narrow page article">
      <h1>Hoe we scannen</h1>
      <p className="short">De gratis scan van Hackwijzer kijkt alleen naar wat openbaar is: hij opent je homepage zoals een gewone bezoeker, leest wat je server meestuurt en bekijkt openbare DNS-gegevens. Daarnaast test hij welke versleuteling je server aankan, of je adres met en zonder www werkt en of er een security.txt is. We breken nergens in, proberen geen wachtwoorden en vullen geen formulieren in.</p>

      <h2>Herken je ons in je logboek?</h2>
      <p>Onze scanner stelt zich voor als:</p>
      <p><code>Mozilla/5.0 (compatible; HackWijzer-scanner/1.0; +https://hackwijzer.nl/scanner)</code></p>
      <p>Iemand heeft via hackwijzer.nl een gratis scan van je site gestart, of je site zat in de steekproef van <Link href="/artikelen/onderzoek-veiligheid-websites-kleine-ondernemers">ons onderzoek</Link>. Daarin noemen we nooit namen van websites. Per scan doen we hooguit ongeveer vijftien gewone verzoeken, alleen op poort 80 en 443.</p>
      {verkoopAan() && <p>Bij de volledige check zijn het er meer, meestal minder dan honderdvijftig. Die draait alleen nadat de eigenaar heeft bewezen dat de site van hem is.</p>}

      <h2>Wat we controleren</h2>
      <table>
        <thead><tr><th>Onderdeel</th><th>Wat we bekijken</th></tr></thead>
        <tbody>{rows.map(([a, b, l]) => <tr key={a}><td>{l ? <Link href={l}>{a}</Link> : a}</td><td>{b}</td></tr>)}</tbody>
      </table>
      <p>Klik op een onderdeel voor uitleg in gewone taal. Over DNSSEC en CAA lees je meer in <Link href="/artikelen/dnssec-en-caa-uitleg">DNSSEC en CAA in gewone taal</Link>, en in het <Link href="/voorbeeld">voorbeeldrapport</Link> zie je hoe de uitkomst eruitziet.</p>

      <h2 id="cijfer">Hoe het cijfer werkt</h2>
      <p>Elke scan begint met 100 punten. Elke bevinding trekt punten af, naar ernst. Een paar zware problemen zetten een plafond, zodat een site met één groot gat nooit een goed cijfer kan halen. Ontbrekende beveiligingsinstellingen (security headers) kosten samen hooguit 12 punten, zodat die alleen nooit tot een onvoldoende leiden:</p>
      <ul>
        <li>Geen werkende https, of een verlopen of ongeldig certificaat: altijd een <strong>F</strong>.</li>
        <li>Verouderde software met bekende lekken: hoogstens een <strong>D</strong>.</li>
        <li>Nog TLS 1.0 of 1.1 aan: hoogstens een <strong>C</strong>.</li>
      </ul>
      <table>
        <thead><tr><th>Cijfer</th><th>Punten</th><th>Betekenis</th></tr></thead>
        <tbody>
          <tr><td>A</td><td>90 tot 100</td><td>Goed op orde</td></tr>
          <tr><td>B</td><td>80 tot 89</td><td>Kleine verbeterpunten</td></tr>
          <tr><td>C</td><td>70 tot 79</td><td>Een paar dingen om aan te pakken</td></tr>
          <tr><td>D</td><td>60 tot 69</td><td>Duidelijke zwakke plekken</td></tr>
          <tr><td>E</td><td>50 tot 59</td><td>Serieuze problemen</td></tr>
          <tr><td>F</td><td>onder 50</td><td>Direct actie nodig</td></tr>
        </tbody>
      </table>

      <h2 id="beperkt">Als een website onze scanner weigert</h2>
      <p>Sommige websites houden scanners tegen of laten alleen bezoekers uit bepaalde landen toe. Dat omzeilen we niet. Je krijgt dan een beperkt rapport zonder cijfer, met alleen wat we zonder de pagina kunnen zien: het certificaat, de versleuteling en de instellingen voor e-mail en domein.</p>

      <h2>Grenzen die we onszelf opleggen</h2>
      <ul>
        <li>We scannen nooit interne netwerkadressen.</li>
        <li>Per webadres hooguit één nieuwe scan per uur; daarna tonen we de laatste uitslag.</li>
        <li>Per bezoeker hooguit tien scans per uur en vijftig per dag.</li>
        <li>Per domein, met alle subdomeinen samen, hooguit twintig scans per uur.</li>
        <li>Rapporten zijn privé, staan niet in zoekmachines en verdwijnen na 90 dagen.</li>
      </ul>

      <h2>Je domein laten uitsluiten</h2>
      <p>Wil je niet dat Hackwijzer jouw domein scant? Mail ons via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>, bij voorkeur vanaf een adres op dat domein. We zetten het dan op een lijst die we nooit meer scannen, met alle subdomeinen erbij.</p>
    </div>
  );
}
