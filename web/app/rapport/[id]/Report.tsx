'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ScanForm } from '@/components/ScanForm';
import { GratisBanner, Upsell, type Voorproef } from './Upsell';
import { Vergelijking } from '@/components/Vergelijking';
import { platformVan, type PlatformInfo } from '@/lib/advies';
import { winst } from '@/lib/cijfer';
import { SITE } from '@/lib/site';
import { Beperkt } from './Beperkt';
import { Feedback } from './Feedback';
import { HerscanBlok } from './HerscanBlok';
import { BadgeBlok } from '@/components/BadgeBlok';

export type Finding = {
  sleutel: string; detail: string | null; groep: string; groep_titel: string; ok: boolean;
  ernst: 'ok' | 'info' | 'laag' | 'middel' | 'hoog' | 'kritiek'; titel: string; uitleg: string | null; oplossing: string | null; aftrek: number; plafond?: string | null; regelt?: string;
};
export type Scan = {
  id: string; hostnaam: string; status: 'wacht' | 'bezig' | 'klaar' | 'mislukt' | 'geannuleerd'; huidige_stap: string | null;
  cijfer: string | null; punten: number | null; fout: string | null; klaar_op: string | null; voor_jou: number;
  vorige?: { cijfer: string; punten: number; klaar_op: string | null; opgelost: number; nieuw: number } | null;
  resultaat: { findings: Finding[]; meta: { gescand_op: string; /** waarom we de site zelf niet konden bekijken */ beperkt?: string; platform?: PlatformInfo; ip?: string[] | null; eind_url?: string; certificaat?: { geldig_tot: string | null; uitgever: string | null }; voorproef?: Voorproef } } | null;
};

const BETEKENIS: Record<string, string> = {
  A: 'Goed op orde', B: 'Kleine verbeterpunten', C: 'Een paar dingen om aan te pakken',
  D: 'Duidelijke zwakke plekken', E: 'Serieuze problemen', F: 'Direct actie nodig',
};
const ERNST_LABEL: Record<string, string> = { kritiek: 'Kritiek', hoog: 'Belangrijk', middel: 'Aanpakken', laag: 'Klein punt', info: 'Tip', ok: 'In orde' };
// Uitlegartikel per bevinding (op sleutel-voorvoegsel; langste match eerst).
const LEES_MEER: [string, string, string][] = [
  ['software', '/artikelen/wordpress-website-beveiligen', 'WordPress en andere software bijwerken'],
  ['header', '/artikelen/security-headers-uitleg', 'Security headers instellen'],
  ['cookies', '/artikelen/security-headers-uitleg#cookies', 'Cookies goed afschermen'],
  ['mail', '/artikelen/spf-dkim-dmarc-uitleg', 'SPF, DKIM en DMARC uitgelegd'],
  ['dns', '/artikelen/dnssec-en-caa-uitleg', 'DNSSEC en CAA in gewone taal'],
  ['securitytxt', '/artikelen/dnssec-en-caa-uitleg#securitytxt', 'Wat is security.txt?'],
  ['hsts', '/artikelen/ssl-certificaat-en-https-uitleg#hsts', 'Wat is HSTS?'],
  ['www', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Het slotje met en zonder www'],
  ['tls', '/artikelen/ssl-certificaat-en-https-uitleg#oude-versleuteling', 'Oude versleuteling uitzetten'],
  ['cert', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Het slotje in orde maken'],
  ['https', '/artikelen/ssl-certificaat-en-https-uitleg', 'SSL, HTTPS en het slotje'],
  ['redirect', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Bezoekers naar https sturen'],
  ['inhoud', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Gemengde inhoud oplossen'],
];
const leesMeer = (sleutel: string) => LEES_MEER.find(([v]) => sleutel === v || sleutel.startsWith(v + '.') || sleutel.startsWith(v + '-'));

const ICO: Record<string, string> = { ok: '✓', info: 'i', laag: '!', middel: '!', hoog: '!', kritiek: '!' };

const HAPERT = 'We kunnen de uitslag nu niet ophalen. We proberen het zo opnieuw.';

/** Het verschil met de vorige scan, zonder verwijt als er niets op te lossen was. */
function watVeranderde(v: NonNullable<Scan['vorige']>, nu: Scan) {
  const delen = [v.opgelost > 0 && `${v.opgelost} ${v.opgelost === 1 ? 'punt' : 'punten'} opgelost`, v.nieuw > 0 && `${v.nieuw} ${v.nieuw === 1 ? 'nieuw punt' : 'nieuwe punten'}`].filter(Boolean);
  return delen.join(', ') || (v.cijfer === nu.cijfer && v.punten === nu.punten ? 'je cijfer is gelijk gebleven' : 'geen punten opgelost of erbij gekomen');
}

const BEZIG = (s: Scan | null) => !s || s.status === 'wacht' || s.status === 'bezig';

/** Uitleg bij een bevinding: waarom het ertoe doet, wat je doet en waar je meer leest. */
function Uitleg({ f }: { f: Finding }) {
  const l = leesMeer(f.sleutel);
  return (
    <div className="body">
      <h3>Waarom is dit belangrijk?</h3>
      <p>{f.uitleg}</p>
      <h3>Wat kun je doen?</h3>
      <p>{f.oplossing}</p>
      {l && <p><Link href={l[1]}>Lees meer: {l[2]}</Link></p>}
      {f.detail && <div className="detail">{f.detail}</div>}
    </div>
  );
}

/** Alle bevindingen per onderdeel. */
export function Bevindingen({ findings, winstVan }: { findings: Finding[]; winstVan?: (f: Finding) => React.ReactNode }) {
  const groups: { titel: string; items: Finding[] }[] = [];
  for (const f of findings) {
    let g = groups.find((x) => x.titel === f.groep_titel);
    if (!g) groups.push((g = { titel: f.groep_titel, items: [] }));
    g.items.push(f);
  }
  for (const g of groups) g.items.sort((a, b) => Number(a.ok) - Number(b.ok) || b.aftrek - a.aftrek);
  return (
    <>
      {groups.map((g) => (
        <section key={g.titel} className="group">
          <h2>{g.titel}</h2>
          {g.items.map((f) => f.ok ? (
            <div key={f.sleutel} className="finding is-ok">
              <div className="summary-row">
                <span className="ico ico-ok" aria-hidden="true">{ICO.ok}</span>
                <span className="ttl">{f.titel}{f.detail ? <span className="form-note" style={{ display: 'block', margin: 0 }}>{f.detail}</span> : null}</span>
                <span className="tag">In orde</span>
              </div>
            </div>
          ) : (
            <details key={f.sleutel} className="finding" open={f.ernst === 'kritiek' || f.ernst === 'hoog'}>
              <summary>
                <span className={`ico ico-${f.ernst}`} aria-hidden="true">{ICO[f.ernst]}</span>
                <span className="ttl">{f.titel}</span>
                {winstVan?.(f)}
                <span className="tag">{f.regelt ? `Regelt ${f.regelt}` : ERNST_LABEL[f.ernst]}</span>
              </summary>
              <Uitleg f={f} />
            </details>
          ))}
        </section>
      ))}
    </>
  );
}

export function Report({ id, initial = null, voorbeeld = false, verkoop = false, herscan = false }: { id: string; initial?: Scan | null; voorbeeld?: boolean; verkoop?: boolean; herscan?: boolean }) {
  const [scan, setScan] = useState<Scan | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<'link' | 'bericht' | 'fout' | null>(null);
  const [toonBericht, setToonBericht] = useState(false);
  const [hapert, setHapert] = useState(false);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0, mislukt = 0;
    async function load() {
      try {
        const r = await fetch(`/api/scan/${id}`, { cache: 'no-store' });
        const j = await r.json();
        if (stop) return;
        if (r.status === 404) { setError(j.error || 'Dit rapport bestaat niet (meer).'); return; }
        if (!r.ok) throw new Error();
        mislukt = 0;
        setHapert(false);
        setScan(j);
        if (j.status === 'wacht' || j.status === 'bezig') {
          tries++;
          timer = setTimeout(load, tries < 40 ? 1500 : 5000);
        }
      } catch {
        // Even geen verbinding of een storing bij ons: de scan loopt gewoon door, dus we blijven vragen.
        if (stop) return;
        setHapert(++mislukt > 1);
        timer = setTimeout(load, Math.min(20000, 1500 * 2 ** mislukt));
      }
    }
    // Afgeronde rapporten komen al kant-en-klaar van de server; alleen lopende scans verversen.
    if (BEZIG(initial)) timer = setTimeout(load, initial ? 1500 : 0);
    return () => { stop = true; clearTimeout(timer); };
  }, [id, initial]);

  if (error) return <div className="wrap narrow page"><h1>Rapport niet gevonden</h1><p>{error}</p><ScanForm /></div>;
  if (!scan) return <div className="wrap progress"><div className="spinner" /><p>{hapert ? HAPERT : 'Rapport laden…'}</p></div>;

  if (scan.status === 'wacht' || scan.status === 'bezig') {
    return (
      <div className="wrap narrow progress" aria-live="polite">
        <div className="spinner" />
        <h1 style={{ fontSize: '1.8rem' }}>We bekijken {scan.hostnaam}</h1>
        <p>{hapert ? HAPERT : scan.status === 'wacht'
          ? (scan.voor_jou > 0 ? `Er ${scan.voor_jou === 1 ? 'is nog 1 scan' : `zijn nog ${scan.voor_jou} scans`} voor je. Even geduld…` : 'De scanner wordt gestart. Dat kan soms een minuutje duren…')
          : `${scan.huidige_stap || 'Bezig'}…`}</p>
        <p className="form-note">Je kunt deze pagina open laten staan. De uitslag verschijnt vanzelf.</p>
      </div>
    );
  }

  if (scan.status !== 'klaar' || !scan.resultaat || !scan.cijfer) {
    if (scan.status === 'mislukt' && scan.resultaat?.meta.beperkt) return <Beperkt scan={scan} />;
    return (
      <div className="wrap narrow page">
        <h1>De scan van {scan.hostnaam} is niet gelukt</h1>
        <p>{scan.fout || 'Er ging iets mis tijdens de scan.'}</p>
        <p>Controleer of het adres klopt en of de website online is, en probeer het opnieuw.</p>
        <ScanForm label="Opnieuw proberen" />
      </div>
    );
  }

  const findings = scan.resultaat.findings;
  const problems = findings.filter((f) => !f.ok).sort((a, b) => b.aftrek - a.aftrek);
  // Wat het platform zelf regelt, hoort niet in de lijst om aan te pakken en niet in het bericht.
  const oplosbaar = problems.filter((f) => !f.regelt);
  const top = oplosbaar.filter((f) => f.ernst !== 'info').slice(0, 3);
  const date = new Date(scan.resultaat.meta.gescand_op).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
  const link = voorbeeld ? `${SITE.url}/voorbeeld` : `${SITE.url}/rapport/${scan.id}`;
  const bericht = `Hoi,\n\nIk heb mijn website ${scan.hostnaam} laten controleren door Hackwijzer en kreeg een ${scan.cijfer} (${scan.punten} van de 100 punten). Kun je naar deze punten kijken?\n\n${
    (top.length ? top : oplosbaar).map((t) => `- ${t.titel}${t.oplossing ? `\n  Wat er moet gebeuren: ${t.oplossing}` : ''}`).join('\n') || '- Er zijn geen belangrijke punten gevonden.'
  }\n\nHet volledige rapport met uitleg per punt:\n${link}\n\nKun je me laten weten wat het kost en wanneer het klaar kan zijn?\n\nGroet,\n`;
  const mail = `mailto:?subject=${encodeURIComponent(`Veiligheidsrapport ${scan.hostnaam}`)}&body=${encodeURIComponent(bericht)}`;
  const kopieer = (tekst: string, wat: 'link' | 'bericht') => {
    // Zonder klembord (oude browser, of niet toegestaan) laten we de tekst zien, dan kan iemand hem zelf kopiëren.
    (navigator.clipboard ? navigator.clipboard.writeText(tekst) : Promise.reject()).then(() => setCopied(wat), () => { setCopied('fout'); setToonBericht(true); });
  };
  const printen = () => {
    document.querySelectorAll('details.finding').forEach((d) => d.setAttribute('open', ''));
    window.print();
  };
  const Winst = ({ f }: { f: Finding }) => {
    if (f.regelt) return null;
    const w = winst(findings, f);
    if (w.punten <= 0 && w.van === w.naar) return null;
    return <span className="winst">+{w.punten} {w.punten === 1 ? 'punt' : 'punten'}{w.naar !== w.van ? ` → ${w.naar}` : ''}</span>;
  };

  return (
    <div className="wrap narrow">
      <div className="report-head">
        <div className={`big-grade g-${scan.cijfer}`} aria-label={`Cijfer ${scan.cijfer}`}>{scan.cijfer}</div>
        <div>
          <h1>{scan.hostnaam}</h1>
          <p><strong>{BETEKENIS[scan.cijfer]}</strong> · {scan.punten} van de 100 punten</p>
          <p className="form-note" style={{ marginTop: 4 }}>Gescand op {date}</p>
        </div>
      </div>

      {voorbeeld ? (
        <div className="free-banner"><span className="pill">Voorbeeld</span><span>Dit is een voorbeeldrapport van een verzonnen bakkerij. Zo ziet jouw rapport eruit na een <Link href="/">gratis scan</Link>.</span></div>
      ) : <GratisBanner cijfer={scan.cijfer} />}

      {scan.vorige && (
        <div className="voor-na">
          <span><span className={`mini-grade g-${scan.vorige.cijfer}`}>{scan.vorige.cijfer}</span> {scan.vorige.punten}</span>
          <span aria-hidden="true">→</span>
          <span><span className={`mini-grade g-${scan.cijfer}`}>{scan.cijfer}</span> {scan.punten}</span>
          <span className="voor-na-tekst">
            Vergeleken met je vorige scan{scan.vorige.klaar_op ? ` van ${new Date(scan.vorige.klaar_op).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' })}` : ''}:{' '}
            {watVeranderde(scan.vorige, scan)}.
          </span>
        </div>
      )}

      {top.length > 0 ? (
        <>
          <h2 style={{ marginTop: '1.4em' }}>{scan.cijfer === 'A' || scan.cijfer === 'B' ? 'Dit kan nog beter' : 'Pak deze punten als eerste aan'}</h2>
          <ol className="top3">{top.map((f, i) => (
            <li key={f.sleutel}>
              <details open={i === 0}>
                <summary><span className="ttl">{f.titel} <Winst f={f} /></span></summary>
                <Uitleg f={f} />
              </details>
            </li>
          ))}</ol>
          <p className="form-note">Klik op een punt voor de uitleg. Erachter staat hoeveel punten het oplossen oplevert, en of je cijfer dan stijgt.</p>
        </>
      ) : (
        <div className="notice"><p><strong>Netjes!</strong> {oplosbaar.length < problems.length ? 'We vonden geen belangrijke punten die je zelf kunt oplossen.' : 'We vonden geen belangrijke zwakke plekken in wat van buitenaf zichtbaar is.'}</p></div>
      )}

      <div className="share no-print">
        <button className="btn btn-green" type="button" onClick={() => { setToonBericht(true); kopieer(bericht, 'bericht'); }}>
          {copied === 'bericht' ? 'Bericht gekopieerd' : 'Kopieer bericht voor je webbouwer'}
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => kopieer(link, 'link')}>
          {copied === 'link' ? 'Link gekopieerd' : 'Kopieer link'}
        </button>
        <a className="btn btn-ghost" href={mail}>Open in je mail</a>
        <button className="btn btn-ghost" type="button" onClick={printen}>Bewaar als pdf</button>
      </div>
      {toonBericht && (
        <div className="bericht no-print">
          <label htmlFor="bericht-tekst"><strong>Je bericht</strong> {copied === 'fout' ? 'Kopiëren lukte niet. Selecteer de tekst en kopieer hem zelf. De link naar je rapport staat erin.' : 'Plak het in je mail of in WhatsApp.'}</label>
          <textarea id="bericht-tekst" readOnly rows={10} value={bericht} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
      <p className="form-note no-print">{voorbeeld ? 'Bij je eigen rapport kun je met deze knoppen het rapport delen, een kant-en-klaar bericht kopiëren of een pdf bewaren.' : 'Dit rapport is privé: alleen wie de link heeft, kan het zien. We bewaren het 90 dagen.'}</p>

      {!voorbeeld && herscan && <HerscanBlok scanId={scan.id} hostnaam={scan.hostnaam} />}

      {voorbeeld ? (
        <section id="volledig" className="upsell no-print">
          <p className="eyebrow">Dit was de gratis versie</p>
          <h2>Gratis scan, volledige check of bewaking?</h2>
          <Vergelijking verkoop={verkoop} />
          <h2>Bekijk nu je eigen website</h2>
          <ScanForm />
        </section>
      ) : (
        <Upsell voorproef={scan.resultaat.meta.voorproef} verkoop={verkoop} cijfer={scan.cijfer} hostnaam={scan.hostnaam} scanId={scan.id} aantalProblemen={oplosbaar.filter((f) => f.ernst !== 'info').length} />
      )}
      {!voorbeeld && <BadgeBlok hostnaam={scan.hostnaam} cijfer={scan.cijfer} op={scan.klaar_op ?? scan.resultaat.meta.gescand_op} cms={platformVan(scan.resultaat.meta)?.cms} />}

      <h2 style={{ marginTop: '1.6em' }}>Alle resultaten van de gratis scan</h2>

      <Bevindingen findings={findings} winstVan={(f) => <Winst f={f} />} />

      {!voorbeeld && <Feedback scanId={scan.id} cijfer={scan.cijfer} />}

      <div className="notice no-print"><p><strong>Dit was de gratis basisscan.</strong> Wil je ook weten wat er achter de voordeur zit? <a href="#volledig">Bekijk bewaking en de volledige check</a>.</p></div>

      <div className="notice warn">
        <p><strong>Geen garantie.</strong> Deze scan kijkt alleen naar wat van buitenaf zichtbaar is, op één moment. Een goede score betekent niet dat je site niet gehackt kan worden. Dit cijfer zegt niets over of de verkoper eerlijk is. {!voorbeeld && <>Twijfel je aan een site van een ander? <Link href="/is-deze-website-te-vertrouwen">Gebruik deze checklist</Link>. </>}Zie de <Link href="/voorwaarden">voorwaarden en disclaimer</Link>.</p>
      </div>

      <div className="no-print">
        <h2>Nog een website controleren?</h2>
        <ScanForm label="Controleer" />
      </div>
    </div>
  );
}
