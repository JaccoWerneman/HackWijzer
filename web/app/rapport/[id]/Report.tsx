'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ScanForm } from '@/components/ScanForm';
import { GratisBanner, Upsell } from './Upsell';

type Finding = {
  sleutel: string; detail: string | null; groep: string; groep_titel: string; ok: boolean;
  ernst: 'ok' | 'info' | 'laag' | 'middel' | 'hoog' | 'kritiek'; titel: string; uitleg: string | null; oplossing: string | null; aftrek: number;
};
export type Scan = {
  id: string; hostnaam: string; status: 'wacht' | 'bezig' | 'klaar' | 'mislukt' | 'geannuleerd'; huidige_stap: string | null;
  cijfer: string | null; punten: number | null; fout: string | null; klaar_op: string | null; voor_jou: number;
  resultaat: { findings: Finding[]; meta: { gescand_op: string; eind_url?: string; certificaat?: { geldig_tot: string | null; uitgever: string | null } } } | null;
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
  ['tls', '/artikelen/ssl-certificaat-en-https-uitleg#oude-versleuteling', 'Oude versleuteling uitzetten'],
  ['cert', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Het slotje in orde maken'],
  ['https', '/artikelen/ssl-certificaat-en-https-uitleg', 'SSL, HTTPS en het slotje'],
  ['redirect', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Bezoekers naar https sturen'],
  ['inhoud', '/artikelen/ssl-certificaat-en-https-uitleg#niet-veilig', 'Gemengde inhoud oplossen'],
];
const leesMeer = (sleutel: string) => LEES_MEER.find(([v]) => sleutel === v || sleutel.startsWith(v + '.') || sleutel.startsWith(v + '-'));

const ICO: Record<string, string> = { ok: '✓', info: 'i', laag: '!', middel: '!', hoog: '!', kritiek: '!' };

const BEZIG = (s: Scan | null) => !s || s.status === 'wacht' || s.status === 'bezig';

export function Report({ id, initial = null }: { id: string; initial?: Scan | null }) {
  const [scan, setScan] = useState<Scan | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    let tries = 0;
    async function load() {
      try {
        const r = await fetch(`/api/scan/${id}`, { cache: 'no-store' });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || 'Dit rapport konden we niet laden.');
        if (stop) return;
        setScan(j);
        if (j.status === 'wacht' || j.status === 'bezig') {
          tries++;
          timer = setTimeout(load, tries < 40 ? 1500 : 5000);
        }
      } catch (e) {
        if (!stop) setError((e as Error).message);
      }
    }
    // Afgeronde rapporten komen al kant-en-klaar van de server; alleen lopende scans verversen.
    if (BEZIG(initial)) timer = setTimeout(load, initial ? 1500 : 0);
    return () => { stop = true; clearTimeout(timer); };
  }, [id, initial]);

  if (error) return <div className="wrap narrow page"><h1>Rapport niet gevonden</h1><p>{error}</p><ScanForm /></div>;
  if (!scan) return <div className="wrap progress"><div className="spinner" /><p>Rapport laden…</p></div>;

  if (scan.status === 'wacht' || scan.status === 'bezig') {
    return (
      <div className="wrap narrow progress" aria-live="polite">
        <div className="spinner" />
        <h1 style={{ fontSize: '1.8rem' }}>We bekijken {scan.hostnaam}</h1>
        <p>{scan.status === 'wacht'
          ? (scan.voor_jou > 0 ? `Er ${scan.voor_jou === 1 ? 'is nog 1 scan' : `zijn nog ${scan.voor_jou} scans`} voor je. Even geduld…` : 'De scanner wordt gestart. Dat kan soms een minuutje duren…')
          : `${scan.huidige_stap || 'Bezig'}…`}</p>
        <p className="form-note">Je kunt deze pagina open laten staan. De uitslag verschijnt vanzelf.</p>
      </div>
    );
  }

  if (scan.status !== 'klaar' || !scan.resultaat || !scan.cijfer) {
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
  const top = problems.filter((f) => f.ernst !== 'info').slice(0, 3);
  const groups: { titel: string; items: Finding[] }[] = [];
  for (const f of findings) {
    let g = groups.find((x) => x.titel === f.groep_titel);
    if (!g) groups.push((g = { titel: f.groep_titel, items: [] }));
    g.items.push(f);
  }
  for (const g of groups) g.items.sort((a, b) => Number(a.ok) - Number(b.ok) || b.aftrek - a.aftrek);
  const date = new Date(scan.resultaat.meta.gescand_op).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
  const link = typeof window !== 'undefined' ? window.location.href : '';
  const mail = `mailto:?subject=${encodeURIComponent(`Veiligheidsrapport ${scan.hostnaam}`)}&body=${encodeURIComponent(
    `Hoi,\n\nIk heb mijn website ${scan.hostnaam} laten controleren door Hackwijzer en kreeg een ${scan.cijfer}. Kun je naar deze punten kijken?\n\n${top.map((t) => `- ${t.titel}`).join('\n')}\n\nHet volledige rapport met uitleg per punt:\n${link}\n`)}`;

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

      <GratisBanner cijfer={scan.cijfer} />

      {top.length > 0 ? (
        <>
          <h2 style={{ marginTop: '1.4em' }}>Pak deze punten als eerste aan</h2>
          <ol className="top3">{top.map((f) => <li key={f.sleutel}>{f.titel}</li>)}</ol>
        </>
      ) : (
        <div className="notice"><p><strong>Netjes!</strong> We vonden geen belangrijke zwakke plekken in wat van buitenaf zichtbaar is.</p></div>
      )}

      <div className="share">
        <button className="btn btn-ghost" type="button" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); }}>
          {copied ? 'Link gekopieerd' : 'Kopieer link naar dit rapport'}
        </button>
        <a className="btn btn-ghost" href={mail}>Stuur naar je webbouwer</a>
      </div>
      <p className="form-note">Dit rapport is privé: alleen wie de link heeft, kan het zien. We bewaren het 90 dagen.</p>

      <Upsell cijfer={scan.cijfer} hostnaam={scan.hostnaam} scanId={scan.id} aantalProblemen={problems.filter((f) => f.ernst !== 'info').length} />

      <h2 style={{ marginTop: '1.6em' }}>Alle resultaten van de gratis scan</h2>

      {groups.map((g) => (
        <section key={g.titel} className="group">
          <h2>{g.titel}</h2>
          {g.items.map((f) => f.ok ? (
            <div key={f.sleutel} className="finding is-ok">
              <div className="summary-row" style={{ display: 'flex', gap: 12, padding: '14px 16px' }}>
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
                <span className="tag">{ERNST_LABEL[f.ernst]}</span>
              </summary>
              <div className="body">
                <h4>Waarom is dit belangrijk?</h4>
                <p>{f.uitleg}</p>
                <h4>Wat kun je doen?</h4>
                <p>{f.oplossing}</p>
                {(() => { const l = leesMeer(f.sleutel); return l ? <p><Link href={l[1]}>Lees meer: {l[2]}</Link></p> : null; })()}
                {f.detail && <div className="detail">{f.detail}</div>}
              </div>
            </details>
          ))}
        </section>
      ))}


      <div className="notice"><p><strong>Dit was de gratis basisscan.</strong> Wil je ook weten wat er achter de voordeur zit? <a href="#volledig">Bekijk de volledige check</a>.</p></div>

      <div className="notice warn">
        <p><strong>Geen garantie.</strong> Deze scan kijkt alleen naar wat van buitenaf zichtbaar is, op één moment. Een goede score betekent niet dat je site niet gehackt kan worden. Zie de <Link href="/voorwaarden">voorwaarden en disclaimer</Link>.</p>
      </div>

      <h2>Nog een website controleren?</h2>
      <ScanForm label="Controleer" />
    </div>
  );
}
