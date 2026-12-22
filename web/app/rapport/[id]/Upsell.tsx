'use client';
import { useState } from 'react';
import { Vergelijking, PRIJS } from '@/components/Vergelijking';
import { AANBOD, euro, JAAR_KORTING } from '@/lib/aanbod';

type Keuze = 'eenmalig' | 'herstel' | 'maandelijks';

const SLECHT = ['D', 'E', 'F'];


/** Korte strook bovenaan het rapport: dit is de gratis versie. */
export function GratisBanner({ cijfer }: { cijfer: string }) {
  return (
    <div className="free-banner">
      <span className="pill">Gratis basisscan</span>
      <span>
        Je ziet alleen de <strong>buitenkant</strong> van je website.{' '}
        {SLECHT.includes(cijfer) ? 'Juist met dit cijfer is het slim om ook te laten kijken wat erachter zit.' : 'Wat erachter zit, kan deze scan niet zien.'}{' '}
        <a href="#volledig">Bekijk wat de volledige check toevoegt</a>
      </span>
    </div>
  );
}

export function Upsell({ verkoop, cijfer, hostnaam, scanId, aantalProblemen }: { verkoop: boolean; cijfer: string; hostnaam: string; scanId: string; aantalProblemen: number }) {
  const slecht = SLECHT.includes(cijfer);
  const goed = cijfer === 'A' || cijfer === 'B';
  const [keuze, setKeuze] = useState<Keuze | null>(null);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [klaar, setKlaar] = useState(false);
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
    ? `Je basis staat goed: een ${cijfer}. Maar een website verandert: er komen updates, plugins en nieuwe lekken bij, en een certificaat of instelling kan zonder waarschuwing stoppen. Met bewaking controleren we je site automatisch opnieuw en krijg je een mail over wat er is veranderd.`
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

      <Vergelijking verkoop={verkoop} />

      <p className="form-note">Omdat de volledige check dieper kijkt, vragen we eerst een simpel bewijs dat de website van jou is. Zo kan niemand andermans site onderzoeken.</p>

      <div className="upsell-actions">
        {goed && (
          <button type="button" className={`btn btn-green${keuze === 'maandelijks' ? ' active' : ''}`} onClick={() => knop('maandelijks')}>Laat mijn site bewaken</button>
        )}
        <button type="button" className={`btn ${goed ? 'btn-light' : 'btn-green'}${keuze === 'eenmalig' ? ' active' : ''}`} onClick={() => knop('eenmalig')}>Ik wil de volledige check</button>
        {goed ? null : slecht ? (
          <button type="button" className={`btn btn-light${keuze === 'herstel' ? ' active' : ''}`} onClick={() => knop('herstel')}>Laat het voor me oplossen</button>
        ) : (
          <button type="button" className={`btn btn-light${keuze === 'maandelijks' ? ' active' : ''}`} onClick={() => knop('maandelijks')}>Laat mijn site bewaken</button>
        )}
      </div>
      <p className="form-note"><strong>Bewaking:</strong> {euro(AANBOD.jaar.cent)} per jaar, inclusief de volledige check en elke twee weken een controle ({JAAR_KORTING}% korting). Of {PRIJS.wachter} na een volledige check, met elke maand een controle.</p>
      {slecht && (
        <p className="form-note"><strong>Laat het voor je oplossen:</strong> geen zin of tijd om het zelf te doen? Wij zorgen dat de gevonden problemen worden hersteld, voor een vaste prijs ({PRIJS.herstel}). Je weet vooraf precies wat het kost.</p>
      )}

      {keuze && (
        <div className="signup">
          {klaar ? (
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
