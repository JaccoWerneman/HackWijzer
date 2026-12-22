'use client';
import { useActionState } from 'react';
import { vraagLinkAction } from './actions';

export function InlogForm() {
  const [s, actie, bezig] = useActionState(vraagLinkAction, null);
  if (s?.klaar) {
    return <div className="notice" role="status"><p><strong>Kijk in je mail.</strong> Heeft {s.email} een account, dan staat er binnen een paar minuten een inloglink in je inbox. Niets gekregen? Kijk ook bij de spam, of controleer of je bij je bestelling een ander adres gebruikte.</p></div>;
  }
  return (
    <form action={actie} className="kl-form">
      <label htmlFor="email">E-mailadres</label>
      <input id="email" name="email" type="email" required autoComplete="email" defaultValue={s?.email} key={s?.email} />
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      <button className="btn btn-green" disabled={bezig}>{bezig ? 'Even geduld…' : 'Stuur me een inloglink'}</button>
    </form>
  );
}
