'use client';
import { useState } from 'react';

/** Aanmelden voor de gratis maandelijkse herscan (lib/herscan.ts). */
export function HerscanBlok({ scanId, hostnaam }: { scanId: string; hostnaam: string }) {
  const [email, setEmail] = useState('');
  const [nieuws, setNieuws] = useState(false);
  const [status, setStatus] = useState<'idle' | 'bezig' | 'klaar'>('idle');
  const [fout, setFout] = useState<string | null>(null);

  async function aanmelden(e: React.FormEvent) {
    e.preventDefault();
    setStatus('bezig');
    setFout(null);
    try {
      const r = await fetch('/api/herscan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, scanId, nieuws }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Er ging iets mis. Probeer het zo nog eens.');
      setStatus('klaar');
    } catch (err) {
      setFout((err as Error).message);
      setStatus('idle');
    }
  }

  return (
    <section className="signup herscan no-print" aria-labelledby="herscan-kop">
      <h2 id="herscan-kop">Krijg een mail als je cijfer verandert</h2>
      {status === 'klaar' ? (
        <p role="status"><strong>Kijk in je mail.</strong> Klik op de knop in de bevestigingsmail, dan staat de maandelijkse scan aan. Niets gekregen? Kijk ook bij je spam. Was je al aangemeld, dan hoef je niets te doen.</p>
      ) : (
        <form onSubmit={aanmelden} noValidate>
          <p>We scannen {hostnaam} elke maand gratis opnieuw. Blijft je cijfer gelijk, dan hoor je niets.</p>
          <div className="signup-row">
            <label htmlFor="herscan-email" className="sr-only">E-mailadres</label>
            <input id="herscan-email" type="email" autoComplete="email" required placeholder="jij@voorbeeld.nl" value={email} onChange={(e) => setEmail(e.target.value)}
              {...(fout ? { 'aria-invalid': true, 'aria-describedby': 'herscan-fout' } : {})} />
            <button className="btn btn-green" type="submit" disabled={status === 'bezig'}>{status === 'bezig' ? 'Even geduld…' : 'Scan elke maand'}</button>
          </div>
          {fout && <p className="form-error" role="alert" id="herscan-fout">{fout}</p>}
          <label className="herscan-vink"><input type="checkbox" checked={nieuws} onChange={(e) => setNieuws(e.target.checked)} /> Mail me ook als de volledige check te koop is</label>
          <p className="form-note">Afmelden kan met één klik in elke mail. Zie de <a href="/privacy">privacyverklaring</a>.</p>
        </form>
      )}
    </section>
  );
}
