// Mail naar klanten via Resend. Zonder RESEND_API_KEY versturen we niets en gaat alles gewoon door.
import { maakMail } from './mailopmaak.js';

const SITE = process.env.SITE_URL || 'https://hackwijzer.nl';

export const mailAan = () => Boolean(process.env.RESEND_API_KEY);

export async function stuurMail({ aan, onderwerp, tekst, html }) {
  if (!mailAan()) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_VAN || 'Hackwijzer <info@hackwijzer.nl>', to: [aan], subject: onderwerp, text: tekst, html }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`mail niet verstuurd (${r.status})`);
  return true;
}

/** Mail na een check. In de mail staan geen details: wie de mail leest, hoeft niet te weten waar het gat zit. */
export function checkMail({ hostnaam, websiteId, cijfer, w, automatisch }) {
  const vast = {
    knop: { tekst: 'Bekijk het rapport', url: `${SITE}/account/website/${websiteId}` },
    na: ['Je logt in met je e-mailadres. Een wachtwoord heb je niet nodig.'],
    voet: ['Een check is een momentopname en geen garantie.', ...(automatisch ? [{ tekst: 'Geen mail meer na elke controle?', link: 'Zet dat uit in je account', url: `${SITE}/account` }] : [])],
  };
  const n = w?.nieuw?.length || 0, o = w?.opgelost?.length || 0;
  const anders = w ? [
    w.scripts_erbij?.length && 'Je site laadt scripts van een partij die er vorige keer niet was.',
    w.dns_gewijzigd && 'De nameservers van je domein zijn gewijzigd.',
    w.mail_gewijzigd && 'De mailserver van je domein is gewijzigd.',
  ].filter(Boolean) : [];
  const punten = (x) => `${x} ${x === 1 ? 'punt' : 'punten'}`;
  if (!w) {
    return maakMail({
      onderwerp: `De volledige check van ${hostnaam} is klaar: ${cijfer}`, voorproef: 'In je account staat per punt een stappenplan.', kop: 'Je rapport is klaar',
      blokken: [`De volledige check van ${hostnaam} is klaar.`, { cijfer, titel: hostnaam, sub: 'Cijfer van A (goed) tot F (direct actie nodig)' }, 'In je account staat per punt een stappenplan. Je kunt het zelf oplossen, of het doorsturen naar je webbouwer.'],
      ...vast,
    });
  }
  const onderwerp = n ? `${hostnaam}: ${n === 1 ? 'er is 1 nieuw punt' : `er zijn ${n} nieuwe punten`} om naar te kijken`
    : anders.length ? `${hostnaam}: er is iets gewijzigd` : o ? `${hostnaam}: ${punten(o)} opgelost` : `${hostnaam}: niets nieuws gevonden`;
  const lijst = [n && { kop: 'Nieuw', tekst: punten(n) }, o && { kop: 'Opgelost', tekst: punten(o) }, ...anders.map((tekst) => ({ kop: 'Gewijzigd', tekst }))].filter(Boolean);
  return maakMail({
    onderwerp, voorproef: w.cijfer_was !== cijfer ? `Je cijfer ging van ${w.cijfer_was} naar ${cijfer}.` : `Je cijfer is gelijk gebleven: ${cijfer}.`,
    kop: n ? 'Er is iets om naar te kijken' : anders.length ? 'Er is iets gewijzigd' : o ? 'Goed bezig' : 'Niets nieuws gevonden',
    blokken: [`We hebben ${hostnaam} opnieuw gecontroleerd.`, { cijfer, titel: hostnaam, sub: w.cijfer_was !== cijfer ? `Vorige keer een ${w.cijfer_was}` : 'Gelijk gebleven' }, ...(lijst.length ? [{ lijst }] : [])],
    ...vast,
  });
}

/* ---------- Waarschuwingen ---------- */

const tijd = (d) => new Date(d).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
const dag = (d) => new Date(d).toLocaleDateString('nl-NL', { dateStyle: 'long', timeZone: 'Europe/Amsterdam' });
const uniek = (l) => [...new Set(l)];
const slot = (l) => {
  const ids = uniek(l.map((m) => m.website_id));
  return {
    knop: { tekst: 'Bekijk het in je account', url: ids.length === 1 ? `${SITE}/account/website/${ids[0]}` : `${SITE}/account` },
    voet: ['Bewaking is een hulpmiddel en geen garantie dat we alles zien.', { tekst: 'Geen waarschuwingen meer?', link: 'Zet dat uit in je account', url: `${SITE}/account` }],
  };
};

// Bij een lek noemen we het onderdeel en de oplossing, want daar kun je meteen iets mee.
// Hoe het lek werkt, staat alleen in het account.
function lekBlokken(l) {
  const sites = [...Map.groupBy(l, (m) => m.hostnaam)];
  return sites.flatMap(([host, ms]) => [`Op ${host}:`, {
    lijst: [...Map.groupBy(ms, (m) => `${m.detail.soort}/${m.detail.slug}`).values()].map((g) => {
      const { naam, versie } = g[0].detail;
      const open = g.some((m) => m.detail.lek.onopgelost);
      return { kop: `${naam}, versie ${versie}`, tekst: open ? 'Er is nog geen update die het lek dicht. Zet dit onderdeel uit tot die er is, of vraag je webbouwer om een alternatief.' : 'Werk dit onderdeel bij naar de nieuwste versie.' };
    }),
  }]);
}

/** Eén mail voor alle meldingen van dezelfde soort bij dezelfde klant. */
export function waarschuwingMail(l) {
  const hosts = uniek(l.map((m) => m.hostnaam));
  const wie = hosts.length === 1 ? hosts[0] : `${hosts.length} websites`;
  const lijst = (f) => ({ lijst: l.map((m) => ({ kop: m.hostnaam, tekst: f(m) })) });
  const voorbij = (m) => new Date(m.detail.tot) < new Date();
  switch (l[0].soort) {
    case 'lek': {
      const delen = uniek(l.map((m) => m.detail.naam));
      return maakMail({
        onderwerp: `${wie}: nieuw lek in ${delen.length === 1 ? delen[0] : `${delen.length} onderdelen`}`, voorproef: 'Lees wat je moet bijwerken.', kop: 'Nieuw lek in software die je gebruikt',
        blokken: ['Er is een lek bekend geworden in software die je gebruikt.', ...lekBlokken(l), 'Maak eerst een back-up en werk daarna zo snel mogelijk bij. Doe je dat niet zelf, stuur deze mail dan door naar je webbouwer.'],
        ...slot(l),
      });
    }
    case 'certificaat': {
      const verlopen = l.every(voorbij);
      return maakMail({
        onderwerp: `${wie}: het certificaat ${verlopen ? 'is verlopen' : 'verloopt bijna'}`, voorproef: 'Vraag je hostingpartij om het te vernieuwen.', kop: `Je certificaat ${verlopen ? 'is verlopen' : 'verloopt bijna'}`,
        blokken: ['Met dit certificaat krijgt je website het slotje in de browser.', lijst((m) => (voorbij(m) ? `Verlopen op ${dag(m.detail.tot)}` : `Geldig tot ${dag(m.detail.tot)}`)),
          'Normaal verlengt een certificaat zichzelf ruim op tijd. Dat lijkt nu niet te gebeuren. Is het verlopen, dan zien bezoekers een grote waarschuwing.', 'Vraag je hostingpartij om het certificaat te vernieuwen en de automatische verlenging na te kijken.'],
        ...slot(l),
      });
    }
    case 'domein': return maakMail({
      onderwerp: `${wie}: let op je domeinnaam`, voorproef: 'Zonder domeinnaam werken je website en je e-mail niet meer.', kop: 'Let op je domeinnaam',
      blokken: [lijst((m) => (m.detail.tot ? `De domeinnaam ${voorbij(m) ? 'is verlopen' : 'loopt af'} op ${dag(m.detail.tot)}` : 'De domeinnaam staat als opgezegd geregistreerd')),
        'Zonder domeinnaam werken je website en je e-mail niet meer, en kan iemand anders hem straks registreren.',
        'Log in bij de partij waar je domeinnaam staat. Kijk of hij automatisch wordt verlengd en of je betaalgegevens kloppen. Is hij opgezegd en was dat niet de bedoeling, bel ze dan vandaag nog.',
        'Typ hun adres zelf in, want oplichters sturen vaak nepmails over domeinnamen.'],
      ...slot(l),
    });
    default: return maakMail({
      onderwerp: `${wie}: niet bereikbaar`, voorproef: 'We konden de site een paar keer achter elkaar niet openen.', kop: hosts.length === 1 ? 'Je website is niet bereikbaar' : `${hosts.length} websites zijn niet bereikbaar`,
      blokken: [`We konden ${hosts.length === 1 ? 'je website' : 'deze websites'} een paar keer achter elkaar niet openen.`, lijst((m) => `Sinds ${tijd(m.detail.sinds)}. ${m.detail.reden}`),
        'Open de site zelf ook even. Doet hij het niet, neem dan contact op met je hostingpartij. Je krijgt een mail zodra we hem weer kunnen openen.'],
      ...slot(l),
    });
  }
}

export function herstelMail(l) {
  const hosts = uniek(l.map((m) => m.hostnaam));
  return maakMail({
    onderwerp: `${hosts.length === 1 ? hosts[0] : `${hosts.length} websites`}: weer bereikbaar`, voorproef: 'We kunnen de site weer openen.', kop: hosts.length === 1 ? 'Je website is weer bereikbaar' : 'Je websites zijn weer bereikbaar',
    blokken: [`We kunnen ${hosts.length === 1 ? 'je website' : 'deze websites'} weer openen.`, {
      lijst: l.map((m) => {
        const min = Math.max(1, Math.round((new Date(m.opgelost_op) - new Date(m.detail.sinds)) / 60000));
        return { kop: m.hostnaam, tekst: `Ongeveer ${min < 90 ? `${min} minuten` : `${Math.round(min / 60)} uur`} niet bereikbaar, vanaf ${tijd(m.detail.sinds)}` };
      }),
    }],
    ...slot(l),
  });
}
