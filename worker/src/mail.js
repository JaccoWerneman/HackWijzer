// Mail naar klanten via Resend. Zonder RESEND_API_KEY versturen we niets en gaat alles gewoon door.
import { maakMail } from './mailopmaak.js';

const SITE = process.env.SITE_URL || 'https://hackwijzer.nl';

export const mailAan = () => Boolean(process.env.RESEND_API_KEY);

let naVerzenden = async () => {};
/** Wordt na elke verstuurde mail aangeroepen, om het verbruik te tellen. */
export const bijVerzonden = (f) => { naVerzenden = f; };

// De worker legt hier vast wat er bij een mislukte mail moet gebeuren (index.js), voor de storingsmail.
let bijFout = async () => {};
export const bijMailfout = (f) => { bijFout = f; };

/** Ligt het aan dit ene adres? Dan gaan we door met de volgende klant. Bij de rest (limiet, storing, sleutel) heeft doorgaan geen zin. */
export const adresFout = (e) => e.status === 400 || e.status === 422;

export async function stuurMail(mail) {
  if (!mailAan()) return false;
  try { await verstuur(mail); } catch (e) {
    await bijFout(mail.aan, e.message).catch(() => {});
    throw e;
  }
  return true;
}

// eenmalig: kenmerk waarmee Resend dezelfde mail binnen een dag niet nog eens verstuurt. afmelden: adres voor de afmeldknop van het mailprogramma.
async function verstuur({ aan, onderwerp, tekst, html, eenmalig, afmelden }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json', ...(eenmalig ? { 'idempotency-key': eenmalig } : {}) },
    body: JSON.stringify({
      from: process.env.MAIL_VAN || 'Hackwijzer <info@hackwijzer.nl>', to: [aan], subject: onderwerp, text: tekst, html,
      ...(afmelden ? { headers: { 'List-Unsubscribe': `<${afmelden}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw Object.assign(new Error(`mail niet verstuurd (${r.status})`), { status: r.status });
  await naVerzenden().catch((e) => console.error('verbruik:', e.message)); // tellen mag een verstuurde mail nooit laten mislukken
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

/** Gratis maandelijkse herscan: alleen als het cijfer anders is dan de vorige keer. */
export function herscanMail({ hostnaam, scanId, was, cijfer, token }) {
  const beter = cijfer < was;
  return {
    ...maakMail({
      onderwerp: `${hostnaam}: je cijfer ging van ${was} naar ${cijfer}`,
      voorproef: beter ? 'Goed bezig. In het rapport zie je wat er nog beter kan.' : 'In het rapport zie je wat er is veranderd en wat je kunt doen.',
      kop: beter ? 'Je cijfer is gestegen' : 'Je cijfer is gedaald',
      blokken: [
        `Dit is je maandelijkse gratis scan van ${hostnaam}.`,
        { cijfer, titel: hostnaam, sub: `Vorige keer een ${was}` },
        ...(beter ? ['In het rapport zie je wat er nog beter kan.']
          : ['We hebben je site twee keer gescand, met een dag ertussen. Het is dus geen korte hapering.', 'In het rapport staat per punt wat je kunt doen. Er staat ook een bericht klaar dat je naar je webbouwer kunt sturen.']),
      ],
      knop: { tekst: 'Bekijk het rapport', url: `${SITE}/rapport/${scanId}` },
      na: beter ? [] : ['Heb je zelf niets veranderd? Dan is er misschien software verouderd, of let onze scan nu op een extra punt.'],
      voet: ['Een scan is een momentopname en geen garantie. Het rapport blijft 90 dagen staan.', { tekst: 'Geen maandelijkse scan meer?', link: 'Meld je af', url: `${SITE}/herscan/afmelden/${token}` }],
    }),
    afmelden: `${SITE}/api/herscan/afmelden?code=${token}`,
  };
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

// Een nieuw script is vaak gewoon zelf toegevoegd. Dan slaan we geen alarm, maar vragen we of het klopt.
function hackMail(l, wie) {
  const vraagje = l.every((m) => m.detail.wat === 'script');
  const s = slot(l);
  const TEKST = {
    script: () => 'Dit script was er eerder niet.',
    doorverwijzing: (d) => `Bezoekers komen uit op ${d.naam}.`,
    woorden: (d) => `Dit stond er eerder niet, misschien onzichtbaar. We zagen onder meer: ${d.woorden.join(', ')}.`,
    japans: () => 'Dit komt vaak voor bij gehackte sites die spam tonen in Google.',
    verstopt: () => 'De code is onleesbaar gemaakt. Hackers doen dat vaak, maar soms doet een gewone plugin het ook.',
    google: () => 'Volgens Google kan je site bezoekers misleiden of schadelijke software bevatten. Browsers kunnen daarom een waarschuwing tonen.',
  };
  const wat = { lijst: l.map((m) => ({ kop: `${m.hostnaam}: ${m.titel}`, tekst: TEKST[m.detail.wat](m.detail) })) };
  const klopt = 'Heb jij of je webbouwer dit zelf gedaan? Klik dan in je account op "Dit klopt". Je krijgt er dan geen mail meer over.';
  if (vraagje) {
    return maakMail({
      onderwerp: `${wie}: nieuw script op je site`, voorproef: 'Heb je dit zelf toegevoegd?', kop: 'Er is iets nieuws op je site',
      blokken: ['Je site laadt een script van een partij die we er eerder niet zagen.', wat, klopt, 'Herken je het niet? Vraag je webbouwer dan om uit te zoeken waar het vandaan komt. Hackers voegen soms een script toe om gegevens van bezoekers te stelen.'],
      ...s,
    });
  }
  return maakMail({
    onderwerp: `${wie}: mogelijk gehackt`, voorproef: 'We zagen iets op je site dat er niet hoort.', kop: hackKop(l),
    blokken: ['We zagen iets wat vaak voorkomt bij gehackte sites. Zeker weten doen we het niet.', wat, ...(l.every((m) => m.detail.wat === 'google') ? [] : [klopt]),
      'Herken je het niet? Bel dan vandaag nog je webbouwer of hostingpartij. Vraag of ze de site kunnen opschonen of een schone back-up kunnen terugzetten. Wijzig daarna alle wachtwoorden en werk de software bij, anders komt de hacker zo weer binnen.'],
    ...s,
    // Google vraagt om deze regel bij elke waarschuwing die van hen komt.
    voet: [...(l.some((m) => m.detail.wat === 'google') ? [{ tekst: 'Over de melding van Google:', link: 'Advisory provided by Google', url: 'https://cloud.google.com/web-risk/docs/advisory' }] : []), ...s.voet],
  });
}
const hackKop = (l) => (uniek(l.map((m) => m.hostnaam)).length === 1 ? 'Je site is mogelijk gehackt' : 'Je sites zijn mogelijk gehackt');

/** Voor de beheerder: een gratis dienst raakt vol. */
export function verbruikMail({ wat, aantal, grens, vol }) {
  const getal = (n) => n.toLocaleString('nl-NL');
  const T = {
    google: { naam: 'Google-controles deze maand', gevolg: vol
      ? 'De Google-controle staat nu op pauze en gaat op de eerste van de volgende maand vanzelf weer aan. De rest van de bewaking loopt gewoon door. Dit kost je niets.'
      : 'Bij 100% zetten we de Google-controle vanzelf op pauze tot de volgende maand. De rest van de bewaking loopt gewoon door. Dit kost je niets.' },
    mailDag: { naam: 'Verstuurde mails vandaag', gevolg: 'Gratis kun je bij Resend 100 mails per dag versturen. Daarboven komen mails vandaag niet meer aan, ook inloglinks en waarschuwingen niet. Gebeurt dit vaker, dan heb je het betaalde pakket van $ 20 per maand nodig.' },
    mailMaand: { naam: 'Verstuurde mails deze maand', gevolg: 'Gratis kun je bij Resend 3.000 mails per maand versturen. Daarboven komen mails niet meer aan, ook inloglinks en waarschuwingen niet. Het betaalde pakket kost $ 20 per maand.' },
    databaseMb: { naam: 'Ruimte in de database, in MB', gevolg: 'Gaat de database over de gratis 500 MB, dan kan Supabase hem blokkeren en werken scans en accounts niet meer. Ruim op of neem het betaalde pakket vanaf $ 25 per maand.' },
  }[wat];
  const deel = `${Math.floor((aantal / grens) * 100)}%`;
  return maakMail({
    onderwerp: vol ? 'Google-controle staat op pauze' : `Verbruik op ${deel}: ${T.naam.toLowerCase()}`,
    voorproef: `${getal(aantal)} van ${getal(grens)} gebruikt.`, kop: vol ? 'De Google-controle staat op pauze' : 'Een gratis grens komt in zicht',
    blokken: [{ lijst: [{ kop: T.naam, tekst: `${getal(aantal)} van ${getal(grens)} (${deel})` }] }, T.gevolg],
    knop: { tekst: 'Bekijk je verbruik', url: `${SITE}/admin?tab=verbruik` },
  });
}

/** De gratis eerste maand stopt vanzelf. */
export function proefEindeMail({ hostnaam, website_id, loopt_tot }) {
  return maakMail({
    onderwerp: `${hostnaam}: je gratis maand bewaking stopt op ${dag(loopt_tot)}`, voorproef: 'Je hoeft niets te doen. Er wordt niets afgeschreven.', kop: 'Je gratis maand is bijna voorbij',
    blokken: [`Bij je volledige check kreeg je een maand gratis bewaking van ${hostnaam}. Die stopt op ${dag(loopt_tot)}.`,
      'Daarna controleren we niet meer automatisch en krijg je geen mail meer als er iets misgaat. Je hoeft niets op te zeggen en er wordt niets afgeschreven.',
      'Wil je dat we blijven opletten? Dan zet je de bewaking voort in je account.'],
    knop: { tekst: 'Bekijk je website', url: `${SITE}/account/website/${website_id}` },
    voet: ['Bewaking is een hulpmiddel en geen garantie dat we alles zien.'],
  });
}

/** Het jaar bewaking stopt vanzelf. */
export function jaarEindeMail({ hostnaam, website_id, loopt_tot }) {
  return maakMail({
    onderwerp: `${hostnaam}: je bewaking stopt op ${dag(loopt_tot)}`, voorproef: 'Er wordt niets automatisch afgeschreven.', kop: 'Je jaar bewaking is bijna voorbij',
    blokken: [`De bewaking van ${hostnaam} loopt tot ${dag(loopt_tot)} en stopt daarna vanzelf. Je hoeft niets op te zeggen en er wordt niets afgeschreven.`,
      'Wil je dat we blijven opletten? Dan kun je nu al een nieuw jaar bestellen. Dat telt op bij de tijd die je nog hebt.'],
    knop: { tekst: 'Bekijk je website', url: `${SITE}/account/website/${website_id}` },
    voet: ['Bewaking is een hulpmiddel en geen garantie dat we alles zien.'],
  });
}

/** Het bewijs van eigendom is weg terwijl er een abonnement loopt, of de bewaking is daardoor gestopt. */
export function bewijsMail({ id, hostnaam, gestopt, stopt_op }) {
  return maakMail({
    onderwerp: gestopt ? `${hostnaam}: de bewaking staat stil` : `${hostnaam}: zet je code terug voor ${dag(stopt_op)}`,
    voorproef: gestopt ? 'We kunnen niet meer zien dat de website van jou is.' : 'Anders stopt de bewaking.', kop: gestopt ? 'De bewaking staat stil' : 'Je code staat niet meer op je site',
    blokken: [
      `We kunnen niet meer zien dat ${hostnaam} van jou is. De code die je daarvoor plaatste, is weg. Dat gebeurt vaak na een nieuw thema, een verhuizing of een wijziging in de DNS.`,
      gestopt ? 'Daarom kijken we nu niet meer naar je website en krijg je geen waarschuwingen. Zet de code terug en klik in je account op "Controleer". Dan gaat de bewaking meteen weer aan.'
        : `Tot ${dag(stopt_op)} bewaken we gewoon door. Zet de code voor die tijd terug en klik in je account op "Controleer".`,
    ],
    knop: { tekst: 'Bekijk je code', url: `${SITE}/account/website/${id}` },
    na: ['Lukt het niet? Antwoord op deze mail, dan kijken we mee.'],
    voet: ['We scannen alleen websites waarvan de eigenaar laat zien dat ze van hem of haar zijn.'],
  });
}

/** De automatische check mislukte drie keer. */
export function checkMisluktMail({ hostnaam, website_id }) {
  return maakMail({
    onderwerp: `${hostnaam}: de volledige check lukte niet`, voorproef: 'We proberen het bij de volgende ronde weer.', kop: 'De volledige check lukte niet',
    blokken: [`We probeerden ${hostnaam} drie keer volledig te controleren, maar dat lukte niet. Meestal houdt een firewall onze scanner tegen, of reageert de site te traag.`,
      'Vraag je hostingpartij om HackWijzer-scanner door te laten. Daarna kun je de check in je account zelf opnieuw starten. De rest van de bewaking loopt gewoon door.'],
    knop: { tekst: 'Bekijk je website', url: `${SITE}/account/website/${website_id}` },
    voet: ['Een check is een momentopname en geen garantie.', { tekst: 'Geen mail meer na elke controle?', link: 'Zet dat uit in je account', url: `${SITE}/account` }],
  });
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
    case 'gehackt': return hackMail(l, wie);
    case 'nepsite': return maakMail({
      onderwerp: `${wie}: nieuwe domeinnaam die op de jouwe lijkt`, voorproef: 'Kijk of je deze naam kent.', kop: 'Iemand gebruikt een naam die op de jouwe lijkt',
      blokken: ['We zagen een domeinnaam die eerder nog niet in gebruik was.', { lijst: l.map((m) => ({ kop: m.detail.naam, tekst: `Lijkt op ${m.hostnaam}${m.detail.mail ? '. Er kan ook mail mee worden verstuurd en ontvangen' : ''}` })) },
        'Dat kan toeval zijn, of een ander bedrijf. Maar oplichters gebruiken zulke namen ook voor nepsites en nepmail.',
        'Heb je de naam zelf geregistreerd? Klik dan in je account op "Dit klopt". Ken je hem niet, open de site dan liever niet en zoek op wie hem heeft geregistreerd. Doet de site zich voor als jouw bedrijf, meld het dan bij de Fraudehelpdesk en waarschuw je klanten.'],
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
