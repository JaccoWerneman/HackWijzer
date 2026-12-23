// Opmaak van alle mails: één ontwerp, met altijd ook een versie in platte tekst.
// Dit bestand staat twee keer in de code: worker/src/mailopmaak.js en web/lib/mailopmaak.js.
// Houd ze gelijk; een test in worker/test/mail.test.js controleert dat.
// Mailprogramma's kennen weinig CSS. Daarom tabellen, stijl per element en gewone lettertypes.

const SITE = process.env.SITE_URL || 'https://hackwijzer.nl';
const KOP = "Georgia, 'Times New Roman', serif";
const TEKST = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const CIJFER = { A: '#059669', B: '#65A30D', C: '#CA8A04', D: '#EA580C', E: '#DC2626', F: '#991B1B' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const alinea = (html, stijl = '') => `<p style="margin:0 0 16px;font:16px/1.6 ${TEKST};color:#1B1E22;${stijl}">${html}</p>`;

function blokHtml(b) {
  if (typeof b === 'string') return alinea(esc(b));
  if (b.cijfer) {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px"><tr>
<td width="64" height="64" align="center" valign="middle" bgcolor="${CIJFER[b.cijfer] || '#565B62'}" style="width:64px;height:64px;border-radius:12px;font:bold 34px/64px ${KOP};color:#FFFFFF">${esc(b.cijfer)}</td>
<td style="padding-left:16px;font:16px/1.5 ${TEKST};color:#1B1E22"><strong>${esc(b.titel)}</strong>${b.sub ? `<br><span style="color:#565B62">${esc(b.sub)}</span>` : ''}</td></tr></table>`;
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-top:1px solid #DDD8CC">${b.lijst.map(({ kop, tekst }) =>
    `<tr><td style="padding:12px 0;border-bottom:1px solid #DDD8CC;font:16px/1.5 ${TEKST};color:#1B1E22">${kop ? `<strong>${esc(kop)}</strong>${tekst ? '<br>' : ''}` : ''}${esc(tekst)}</td></tr>`).join('')}</table>`;
}

function blokTekst(b) {
  if (typeof b === 'string') return b;
  if (b.cijfer) return [`Cijfer: ${b.cijfer}`, b.sub].filter(Boolean).join('\n');
  return b.lijst.map(({ kop, tekst }) => `- ${[kop, tekst].filter(Boolean).join(': ')}`).join('\n');
}

/**
 * Maakt van een beschrijving een mail: { onderwerp, tekst, html }.
 * voorproef = de regel die in de inbox naast het onderwerp staat.
 * voet = kleine regels onderaan, als tekst of als { tekst, link, url }.
 */
export function maakMail({ onderwerp, voorproef, kop, blokken, knop, kaleLink = false, na = [], voet = [] }) {
  const tekst = [
    'Hoi,', ...blokken.map(blokTekst), ...(knop ? [`${knop.tekst}:\n${knop.url}`] : []), ...na,
    ...voet.map((v) => (typeof v === 'string' ? v : `${v.tekst} ${v.link}: ${v.url}`)), 'Hackwijzer',
  ].join('\n\n') + '\n';

  const klein = `font:14px/1.55 ${TEKST};color:#565B62`;
  const html = `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(onderwerp)}</title></head>
<body style="margin:0;padding:0;background:#F3F0E8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(voorproef)}${'&#847;&zwnj;&nbsp;'.repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F3F0E8"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
<tr><td bgcolor="#0F3D2E" style="padding:18px 28px;border-radius:12px 12px 0 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle"><img src="${esc(SITE)}/mail-logo.png" width="28" height="28" alt="" style="display:block;border:0"></td>
<td valign="middle" style="padding-left:10px;font:bold 20px/28px ${KOP};color:#FBFAF6">Hackwijzer</td></tr></table></td></tr>
<tr><td bgcolor="#FFFFFF" style="padding:32px 28px 20px;border-radius:0 0 12px 12px">
<h1 style="margin:0 0 16px;font:bold 26px/1.25 ${KOP};color:#1B1E22">${esc(kop)}</h1>
${blokken.map(blokHtml).join('\n')}
${knop ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr><td bgcolor="#0B6649" style="border-radius:10px"><a href="${esc(knop.url)}" style="display:inline-block;padding:14px 26px;font:bold 16px/1.2 ${TEKST};color:#FFFFFF;text-decoration:none;border-radius:10px">${esc(knop.tekst)}</a></td></tr></table>` : ''}
${na.map((x) => alinea(esc(x))).join('\n')}
${knop && kaleLink ? `<p style="margin:0 0 12px;padding-top:16px;border-top:1px solid #DDD8CC;${klein}">Werkt de knop niet? Kopieer dan dit adres naar je browser:<br><a href="${esc(knop.url)}" style="color:#0B6649;word-break:break-all">${esc(knop.url)}</a></p>` : ''}
</td></tr>
<tr><td style="padding:20px 28px;${klein}">${[
    ...voet.map((v) => (typeof v === 'string' ? esc(v) : `${esc(v.tekst)} <a href="${esc(v.url)}" style="color:#0B6649">${esc(v.link)}</a>`)),
    `<a href="${esc(SITE)}" style="color:#0B6649">hackwijzer.nl</a>`,
  ].map((x) => `<p style="margin:0 0 8px;${klein}">${x}</p>`).join('')}</td></tr>
</table></td></tr></table></body></html>`;
  return { onderwerp, tekst, html };
}
