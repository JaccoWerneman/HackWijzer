// Mail naar klanten via Resend. Zonder RESEND_API_KEY versturen we niets en gaat alles gewoon door.
const SITE = process.env.SITE_URL || 'https://hackwijzer.nl';

export const mailAan = () => Boolean(process.env.RESEND_API_KEY);

export async function stuurMail({ aan, onderwerp, tekst }) {
  if (!mailAan()) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_VAN || 'Hackwijzer <info@hackwijzer.nl>', to: [aan], subject: onderwerp, text: tekst }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Error(`mail niet verstuurd (${r.status})`);
  return true;
}

/** Tekst van de mail na een check. In de mail staan geen details: wie de mail leest, hoeft niet te weten waar het gat zit. */
export function checkMail({ hostnaam, websiteId, cijfer, w, automatisch }) {
  const link = `${SITE}/account/website/${websiteId}`;
  const voet = `\n\nBekijk het rapport (je logt in met je e-mailadres):\n${link}\n\nEen check is een momentopname en geen garantie.\n\nHackwijzer\n${automatisch ? `Geen mail meer na elke controle? Zet dat uit op ${SITE}/account\n` : ''}`;
  const n = w?.nieuw?.length || 0, o = w?.opgelost?.length || 0;
  const anders = w ? [
    w.scripts_erbij?.length && 'Je site laadt scripts van een partij die er vorige keer niet was.',
    w.dns_gewijzigd && 'De nameservers van je domein zijn gewijzigd.',
    w.mail_gewijzigd && 'De mailserver van je domein is gewijzigd.',
  ].filter(Boolean) : [];
  const punten = (x) => `${x} ${x === 1 ? 'punt' : 'punten'}`;
  if (!w) {
    return { onderwerp: `De volledige check van ${hostnaam} is klaar: ${cijfer}`, tekst: `Hoi,\n\nDe volledige check van ${hostnaam} is klaar. Het cijfer is een ${cijfer}. In je account staat per punt een stappenplan.${voet}` };
  }
  const regels = [
    `Cijfer: ${cijfer}${w.cijfer_was !== cijfer ? ` (vorige keer ${w.cijfer_was})` : ' (gelijk gebleven)'}`,
    n && `Nieuw: ${punten(n)}`, o && `Opgelost: ${punten(o)}`, ...anders,
  ].filter(Boolean).join('\n');
  const onderwerp = n ? `${hostnaam}: ${n === 1 ? 'er is 1 nieuw punt' : `er zijn ${n} nieuwe punten`} om naar te kijken`
    : anders.length ? `${hostnaam}: er is iets gewijzigd` : o ? `${hostnaam}: ${punten(o)} opgelost` : `${hostnaam}: niets nieuws gevonden`;
  return { onderwerp, tekst: `Hoi,\n\nWe hebben ${hostnaam} opnieuw gecontroleerd.\n\n${regels}${voet}` };
}

/* ---------- Waarschuwingen ---------- */

const tijd = (d) => new Date(d).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
const dag = (d) => new Date(d).toLocaleDateString('nl-NL', { dateStyle: 'long', timeZone: 'Europe/Amsterdam' });
const uniek = (l) => [...new Set(l)];
const linkNaar = (l) => (l.length === 1 ? `${SITE}/account/website/${l[0].website_id}` : `${SITE}/account`);
const afsluiter = (l) => `\n\nBekijk het in je account (je logt in met je e-mailadres):\n${linkNaar(uniek(l.map((m) => m.website_id)).map((website_id) => ({ website_id })))}\n\nBewaking is een hulpmiddel en geen garantie dat we alles zien.\n\nHackwijzer\nGeen waarschuwingen meer? Zet dat uit op ${SITE}/account\n`;

// Bij een lek noemen we het onderdeel en de oplossing, want daar kun je meteen iets mee.
// Hoe het lek werkt, staat alleen in het account.
function lekRegels(l) {
  return perWebsite(l).map(([host, ms]) => `${host}\n${[...Map.groupBy(ms, (m) => `${m.detail.soort}/${m.detail.slug}`).values()].map((g) => {
    const { naam, versie } = g[0].detail;
    const open = g.some((m) => m.detail.lek.onopgelost);
    return `- ${naam}, versie ${versie}. ${open ? 'Er is nog geen update die het lek dicht. Zet dit onderdeel uit tot die er is, of vraag je webbouwer om een alternatief.' : 'Werk dit onderdeel bij naar de nieuwste versie.'}`;
  }).join('\n')}`).join('\n\n');
}
const perWebsite = (l) => [...Map.groupBy(l, (m) => m.hostnaam)];

/** Eén mail voor alle meldingen van dezelfde soort bij dezelfde klant. */
export function waarschuwingMail(l) {
  const hosts = uniek(l.map((m) => m.hostnaam));
  const wie = hosts.length === 1 ? hosts[0] : `${hosts.length} websites`;
  const regels = (f) => l.map((m) => `- ${m.hostnaam}: ${f(m)}`).join('\n');
  switch (l[0].soort) {
    case 'lek': {
      const delen = uniek(l.map((m) => m.detail.naam));
      return {
        onderwerp: `${wie}: nieuw lek in ${delen.length === 1 ? delen[0] : `${delen.length} onderdelen`}`,
        tekst: `Hoi,\n\nEr is een lek bekend geworden in software die je gebruikt:\n\n${lekRegels(l)}\n\nMaak eerst een back-up en werk daarna zo snel mogelijk bij. Doe je dat niet zelf, stuur deze mail dan door naar je webbouwer.${afsluiter(l)}`,
      };
    }
    case 'certificaat': return {
      onderwerp: `${wie}: het certificaat ${l.every((m) => new Date(m.detail.tot) < new Date()) ? 'is verlopen' : 'verloopt bijna'}`,
      tekst: `Hoi,\n\nMet dit certificaat krijgt je website het slotje in de browser:\n\n${regels((m) => (new Date(m.detail.tot) < new Date() ? `verlopen op ${dag(m.detail.tot)}` : `geldig tot ${dag(m.detail.tot)}`))}\n\nNormaal verlengt een certificaat zichzelf ruim op tijd. Dat lijkt nu niet te gebeuren. Is het verlopen, dan zien bezoekers een grote waarschuwing.\n\nVraag je hostingpartij om het certificaat te vernieuwen en de automatische verlenging na te kijken.${afsluiter(l)}`,
    };
    case 'domein': return {
      onderwerp: `${wie}: let op je domeinnaam`,
      tekst: `Hoi,\n\n${regels((m) => (m.detail.tot ? `de domeinnaam ${new Date(m.detail.tot) < new Date() ? 'is verlopen' : 'loopt af'} op ${dag(m.detail.tot)}` : 'de domeinnaam staat als opgezegd geregistreerd'))}\n\nZonder domeinnaam werken je website en je e-mail niet meer, en kan iemand anders hem straks registreren.\n\nLog in bij de partij waar je domeinnaam staat. Kijk of hij automatisch wordt verlengd en of je betaalgegevens kloppen. Is hij opgezegd en was dat niet de bedoeling, bel ze dan vandaag nog. Typ hun adres zelf in, want oplichters sturen vaak nepmails over domeinnamen.${afsluiter(l)}`,
    };
    default: return {
      onderwerp: `${wie}: niet bereikbaar`,
      tekst: `Hoi,\n\nWe konden ${hosts.length === 1 ? 'je website' : 'deze websites'} een paar keer achter elkaar niet openen:\n\n${regels((m) => `sinds ${tijd(m.detail.sinds)}. ${m.detail.reden}`)}\n\nOpen de site zelf ook even. Doet hij het niet, neem dan contact op met je hostingpartij. Je krijgt een mail zodra we hem weer kunnen openen.${afsluiter(l)}`,
    };
  }
}

export function herstelMail(l) {
  const hosts = uniek(l.map((m) => m.hostnaam));
  return {
    onderwerp: `${hosts.length === 1 ? hosts[0] : `${hosts.length} websites`}: weer bereikbaar`,
    tekst: `Hoi,\n\nWe kunnen ${hosts.length === 1 ? 'je website' : 'deze websites'} weer openen:\n\n${l.map((m) => {
      const min = Math.max(1, Math.round((new Date(m.opgelost_op) - new Date(m.detail.sinds)) / 60000));
      return `- ${m.hostnaam}: ongeveer ${min < 90 ? `${min} minuten` : `${Math.round(min / 60)} uur`} niet bereikbaar, vanaf ${tijd(m.detail.sinds)}`;
    }).join('\n')}${afsluiter(l)}`,
  };
}
