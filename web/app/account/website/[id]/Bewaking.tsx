import type { Melding, Stand } from '@/lib/klant/bewaking';

const datum = (d: Date | string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
const moment = (d: Date | string) => new Date(d).toLocaleString('nl-NL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });

function uitleg(m: Melding) {
  const { detail: d } = m;
  if (m.soort === 'offline') return `Sinds ${moment(d.sinds!)}. ${d.reden} Neem contact op met je hostingpartij als je de site zelf ook niet kunt openen.`;
  if (m.soort === 'certificaat') return `Geldig tot ${datum(d.tot!)}. Vraag je hostingpartij om het te vernieuwen en de automatische verlenging na te kijken.`;
  if (m.soort === 'domein') return `${d.tot ? `Einddatum: ${datum(d.tot)}.` : 'De naam staat als opgezegd geregistreerd.'} Log in bij de partij waar je domeinnaam staat en controleer de verlenging.`;
  const l = d.lek!;
  return <>Je gebruikt versie {d.versie}. {l.onopgelost ? 'Er is nog geen update. Zet dit onderdeel uit tot die er is.' : l.opgelost_in ? `Opgelost in versie ${l.opgelost_in}. Maak een back-up en werk bij.` : 'Maak een back-up en werk bij naar de nieuwste versie.'}<span className="form-note"><span lang="en">{l.titel}</span>{l.cve ? ` (${l.cve})` : ''}</span></>;
}

export function Bewaking({ stand: s, meldingen }: { stand: Stand | null; meldingen: Melding[] }) {
  if (!s) return null;
  const open = meldingen.filter((m) => !m.opgelost_op), klaar = meldingen.filter((m) => m.opgelost_op);
  const certOver = s.cert_tot && new Date(s.cert_tot) < new Date();
  const regels: [string, string, boolean][] = [
    ['Bereikbaar', s.online === null ? 'Eerste controle volgt' : s.online ? 'Ja' : 'Nee', s.online === false],
    ['Certificaat', s.cert_tot ? `${certOver ? 'Verlopen op' : 'Geldig tot'} ${datum(s.cert_tot)}` : 'Nog niet gezien', Boolean(certOver)],
    ['Domeinnaam', s.domein_status === 'opgezegd' ? 'Opgezegd' : s.domein_tot ? `Loopt tot ${datum(s.domein_tot)}` : s.domein_status === 'geen-datum' ? 'Geen opzegging gezien' : 'Nog niet gezien', s.domein_status === 'opgezegd'],
    ['Nieuwe lekken', s.lekken_op ? `Gecontroleerd op ${moment(s.lekken_op)}` : 'Start na de volgende volledige check', false],
  ];
  return (
    <section className="kl-bewaking">
      <h2>Bewaking</h2>
      <dl>{regels.map(([k, v, mis]) => <div key={k} className={mis ? 'mis' : undefined}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {open.length > 0 && <ul className="kl-alarm">{open.map((m) => <li key={m.id}><strong>{m.titel}</strong><div>{uitleg(m)}</div></li>)}</ul>}
      {klaar.length > 0 && <details><summary>Eerdere waarschuwingen</summary><ul className="kl-ok">{klaar.map((m) => <li key={m.id}>{m.titel}<span className="form-note">Van {moment(m.aangemaakt_op)} tot {moment(m.opgelost_op!)}</span></li>)}</ul></details>}
    </section>
  );
}
