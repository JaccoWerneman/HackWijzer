'use client';
import { useActionState } from 'react';
import { herroepAction } from './actions';

export function HerroepForm({ nummer = '', email = '' }: { nummer?: string; email?: string }) {
  const [s, actie, bezig] = useActionState(herroepAction, null);
  if (s?.ok) return <div className="notice" role="status"><p><strong>Gelukt.</strong> {s.ok}</p></div>;
  return (
    <form action={actie} className="kl-form">
      <label htmlFor="nummer">Bestelnummer</label>
      <input id="nummer" name="nummer" inputMode="numeric" required defaultValue={nummer} />
      <label htmlFor="email">E-mailadres van de bestelling</label>
      <input id="email" name="email" type="email" required autoComplete="email" defaultValue={email} />
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      <button className="btn" disabled={bezig}>{bezig ? 'Even geduld…' : 'Mijn aankoop ongedaan maken'}</button>
    </form>
  );
}
