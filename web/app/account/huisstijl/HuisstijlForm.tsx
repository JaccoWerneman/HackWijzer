'use client';
import { useActionState } from 'react';
import { huisstijlAction } from './actions';

export function HuisstijlForm({ naam, contact, logo }: { naam: string | null; contact: string | null; logo: string | null }) {
  const [s, actie, bezig] = useActionState(huisstijlAction, null);
  return (
    <form action={actie} className="kl-form">
      <label htmlFor="hs-naam">Naam van je bedrijf</label>
      <input id="hs-naam" name="naam" required maxLength={80} defaultValue={naam ?? ''} autoComplete="organization" />
      <label htmlFor="hs-contact">Contactgegevens onder het rapport</label>
      <input id="hs-contact" name="contact" maxLength={200} defaultValue={contact ?? ''} placeholder="info@jouwbureau.nl, 020 123 45 67" />
      <label htmlFor="hs-logo">{logo ? 'Ander logo' : 'Logo'}</label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo && <img src={logo} alt="Je huidige logo" className="kl-logo" />}
      <input id="hs-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" />
      <p className="form-note">Een png, jpg of webp van hooguit 400 kB. Een logo op een witte of doorzichtige achtergrond staat het mooist.</p>
      {logo && <label className="kl-vink"><input type="checkbox" name="weg" value="ja" /><span>Haal mijn logo weg</span></label>}
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      {s?.ok && <p role="status">Opgeslagen. Je ziet het in elk klantrapport.</p>}
      <button className="btn btn-green" disabled={bezig}>Opslaan</button>
    </form>
  );
}
