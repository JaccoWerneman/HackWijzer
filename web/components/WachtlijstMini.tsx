'use client';
import { useState } from 'react';

/** Aanmelden voor de wachtlijst van de volledige check, zonder eerst te scannen. */
export function WachtlijstMini() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'bezig' | 'klaar'>('idle');
  const [fout, setFout] = useState<string | null>(null);

  if (status === 'klaar') return <p className="vgl-klaar"><strong>Je staat op de lijst.</strong> Je hoort het als eerste.</p>;
  if (!open) {
    return (
      <button type="button" className="btn btn-green" onClick={() => {
        setOpen(true);
        fetch('/api/wachtlijst', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ klik: true, interesse: 'eenmalig', cijfer: '?' }) }).catch(() => {});
      }}>Zet me op de wachtlijst</button>
    );
  }
  return (
    <form className="vgl-form" noValidate onSubmit={async (e) => {
      e.preventDefault(); setStatus('bezig'); setFout(null);
      try {
        const r = await fetch('/api/wachtlijst', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, interesse: 'eenmalig' }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Er ging iets mis.');
        setStatus('klaar');
      } catch (err) { setFout((err as Error).message); setStatus('idle'); }
    }}>
      <label htmlFor="vgl-email" className="sr-only">E-mailadres</label>
      <input id="vgl-email" type="email" autoComplete="email" placeholder="jij@voorbeeld.nl" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
      <button className="btn btn-green" type="submit" disabled={status === 'bezig'}>{status === 'bezig' ? 'Even geduld…' : 'Aanmelden'}</button>
      {fout && <p className="form-error" role="alert">{fout}</p>}
      <p className="form-note">Alleen om je te laten weten wanneer het start. <a href="/privacy">Privacy</a></p>
    </form>
  );
}
