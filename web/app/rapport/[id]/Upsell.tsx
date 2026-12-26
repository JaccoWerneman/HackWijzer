'use client';
import { useState } from 'react';
import { Vergelijking, PRIJS } from '@/components/Vergelijking';
import { AANBOD, euro } from '@/lib/aanbod';

type Keuze = 'eenmalig' | 'herstel' | 'maandelijks';

const SLECHT = ['D', 'E', 'F'];

/** Aantallen uit de gratis scan (worker/src/onderdelen.js). Namen staan er bewust niet in: iedereen kan elke site gratis scannen. */
export type Voorproef = { cms: string | null; plugins: number; themas: number; partijen: number };
const CMS: Record<string, string> = { wordpress: 'WordPress', joomla: 'Joomla', drupal: 'Drupal', shopify: 'Shopify', wix: 'Wix', squarespace: 'Squarespace' };

/** Wat we al zagen, en wat de volledige check daarmee doet. Alleen aantallen, en nooit doen alsof we al een lek vonden. */
function zagen(v: Voorproef): [string, string][] {
  const uit: [string, string][] = [];
  if (v.cms === 'wordpress') {
    const delen = [v.plugins && `${v.plugins} ${v.plugins === 1 ? 'plugin' : 'plugins'}`, v.themas && (v.themas === 1 ? 'een thema' : `${v.themas} thema’s`)].filter(Boolean).join(' en ');
    uit.push(delen ? [`WordPress met ${delen}`, 'De volledige check zoekt de versies op en vergelijkt ze met de lijst van bekende lekken.']
      : ['WordPress', 'De volledige check zoekt welke plugins je gebruikt en vergelijkt ze met de lijst van bekende lekken.']);
  } else if (v.cms && ['shopify', 'wix', 'squarespace'].includes(v.cms)) {
    uit.push([CMS[v.cms], `${CMS[v.cms]} houdt de basis zelf bij. De volledige check kijkt vooral naar wat jij zelf beheert: je mail, je domein, vergeten subdomeinen en namen die op de jouwe lijken.`]);
  } else if (v.cms && CMS[v.cms]) uit.push([CMS[v.cms], 'De volledige check zoekt naar openstaande bestanden en een beheerpagina die voor iedereen bereikbaar is.']);
  if (v.partijen > 0) uit.push([`Scripts van ${v.partijen} andere ${v.partijen === 1 ? 'partij' : 'partijen'}`, 'Met bewaking krijg je een mail als daar ineens een onbekende partij bij komt.']);
  return uit;
}


/** Korte strook bovenaan het rapport: dit is de gratis versie. */
export function GratisBanner({ cijfer }: { cijfer: string }) {
  return (
    <div className="free-banner">
      <span className="pill">Gratis basisscan</span>
      <span>
        Je ziet alleen de <strong>buitenkant</strong> van je website.{' '}
        {SLECHT.includes(cijfer) ? 'Juist met dit cijfer is het slim om ook te laten kijken wat erachter zit.' : 'Wat erachter zit, kan deze scan niet zien.'}{' '}
        <a href="#volledig">Bekijk wat bewaking toevoegt</a>
      </span>
    </div>
  );
}

export function Upsell({ voorproef, verkoop, cijfer, hostnaam, scanId, aantalProblemen }: { voorproef?: Voorproef; verkoop: boolean; cijfer: string; hostnaam: string; scanId: string; aantalProblemen: number }) {
  const gezien = voorproef ? zagen(voorproef) : [];
  const slecht = SLECHT.includes(cijfer);
  const goed = cijfer === 'A' || cijfer === 'B';
  const [keuze, setKeuze] = useState<Keuze | null>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [klaar, setKlaar] = useState(false);
  const [bevestigen, setBevestigen] = useState(false);
  const [fout, setFout] = useState<string | null>(null);

  function kies(k: Keuze) {
    setKeuze(k);
    setKlaar(false);
    setFout(null);
    fetch('/api/wachtlijst', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ klik: true, interesse: k, cijfer }) }).catch(() => {});
  }

  async function aanmelden(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFout(null);
    try {
      const r = await fetch('/api/wachtlijst', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, url: hostnaam, scanId, interesse: keuze }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Er ging iets mis. Probeer het zo nog eens.');
      setBevestigen(j.bevestigen === true);
      setKlaar(true);
    } catch (err) {
      setFout((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // Staat de verkoop aan, dan gaan check en bewaking naar de bestelpagina. Herstel blijft een aanmelding.
  function naarBestellen(k: Keuze) {
    fetch('/api/wachtlijst', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ klik: true, interesse: k, cijfer }) }).catch(() => {});
    location.href = `/bestellen?url=${encodeURIComponent(hostnaam)}&product=${k === 'maandelijks' ? 'jaar' : 'eenmalig'}`;
  }
  const knop = (k: Keuze) => (verkoop && k !== 'herstel' ? naarBestellen(k) : kies(k));

  const intro = goed
    ? `Je basis staat goed: een ${cijfer}. Maar een website verandert: er komen updates, plugins en nieuwe lekken bij, en een certificaat of instelling kan zonder waarschuwing stoppen.`
    : slecht
    ? `Je website kreeg een ${cijfer}. We vonden ${aantalProblemen} ${aantalProblemen === 1 ? 'punt' : 'punten'} aan de buitenkant, en dat is vaak niet alles: wie de voordeur open laat, heeft meestal ook binnen iets laten liggen. Hackers gebruiken juist wat deze gratis scan niet ziet, zoals verouderde plugins en vergeten bestanden.`
    : aantalProblemen > 0
      ? `We vonden ${aantalProblemen} ${aantalProblemen === 1 ? 'punt' : 'punten'} aan de buitenkant. Maar veel hacks bij kleine websites komen binnen via verouderde plugins, vergeten bestanden en open inlogpagina’s. Dat kan deze gratis scan niet zien.`
      : 'De buitenkant ziet er goed uit. Maar veel hacks bij kleine websites komen binnen via verouderde plugins, vergeten bestanden en open inlogpagina’s. Dat kan deze gratis scan niet zien.';

  const labels: Record<Keuze, string> = {
    eenmalig: `Volledige check (${PRIJS.volledig})`,
    herstel: `Laat het voor je oplossen (${PRIJS.herstel})`,
    maandelijks: 'Bewaking',
  };

  return (
    <section id="volledig" className={`upsell${slecht ? ' urgent' : ''}`}>
      <p className="eyebrow">Dit was de gratis versie</p>
      <h2>{goed ? 'Houd het zo: laat je site bewaken' : slecht ? 'Laat zien wat er achter de voordeur gebeurt' : 'Weet ook wat er binnen aan de hand is'}</h2>
      <p>{intro}</p>
      <p><strong>Met bewaking per jaar ({euro(AANBOD.jaar.cent)})</strong> krijg je eerst de volledige check, die verder kijkt dan deze gratis scan. Daarna controleren we je site elke twee weken opnieuw en mailen we je als er iets misgaat.</p>

      {gezien.length > 0 && (
        <div className="voorproef">
          <h3>Dit zagen we al op {hostnaam}</h3>
          <ul>{gezien.map(([wat, dan]) => <li key={wat}><strong>{wat}</strong><span>{dan}</span></li>)}</ul>
        </div>
      )}

      <Vergelijking verkoop={verkoop} />

      <p className="form-note">Omdat de volledige check dieper kijkt, vragen we eerst een simpel bewijs dat de website van jou is. Zo kan niemand andermans site onderzoeken.</p>

      <div className="upsell-actions">
        <button type="button" className={`btn btn-green${keuze === 'maandelijks' ? ' active' : ''}`} onClick={() => knop('maandelijks')}>Laat mijn site bewaken</button>
        <button type="button" className={`btn btn-light${keuze === 'eenmalig' ? ' active' : ''}`} onClick={() => knop('eenmalig')}>Alleen de volledige check</button>
        {slecht && (
          <button type="button" className={`btn btn-light${keuze === 'herstel' ? ' active' : ''}`} onClick={() => knop('herstel')}>Laat het voor me oplossen</button>
        )}
      </div>
      {slecht && (
        <p className="form-note"><strong>Laat het voor je oplossen:</strong> geen zin of tijd om het zelf te doen? Wij zorgen dat de gevonden problemen worden hersteld, voor een vaste prijs ({PRIJS.herstel}). Je weet vooraf precies wat het kost.</p>
      )}

      {keuze && (
        <div className="signup">
          {klaar && bevestigen ? (
            <p><strong>Nog één klik.</strong> We stuurden een mail naar {email}. Klik daarin op de knop, dan sta je op de lijst. Geen mail gekregen? Kijk even bij je ongewenste mail.</p>
          ) : klaar ? (
            <p><strong>Je staat op de lijst.</strong> We mailen je zodra {labels[keuze].toLowerCase()} beschikbaar is voor {hostnaam}. Geen spam, en je kunt je altijd afmelden.</p>
          ) : (
            <form onSubmit={aanmelden} noValidate>
              <p style={{ marginTop: 0 }}><strong>{labels[keuze]}</strong> start binnenkort. Laat je e-mailadres achter, dan hoor je het als eerste.</p>
              <div className="signup-row">
                <label htmlFor="wl-email" className="sr-only">E-mailadres</label>
                <input id="wl-email" type="email" autoComplete="email" required placeholder="jij@voorbeeld.nl" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button className="btn btn-green" type="submit" disabled={busy}>{busy ? 'Even geduld…' : 'Houd me op de hoogte'}</button>
              </div>
              {fout && <p className="form-error" role="alert">{fout}</p>}
              <p className="form-note">We gebruiken je e-mailadres alleen hiervoor. Zie de <a href="/privacy">privacyverklaring</a>.</p>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
