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
