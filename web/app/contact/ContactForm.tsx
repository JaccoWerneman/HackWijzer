'use client';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { MAX, ONDERWERPEN } from '@/lib/contact';
import { contactAction } from './actions';

export function ContactForm() {
  const [s, actie, bezig] = useActionState(contactAction, null);
  const [onderwerp, setOnderwerp] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const klaar = useRef<HTMLDivElement>(null);
  const v = s?.velden;

  // Na versturen: naar de bevestiging, of naar het veld dat nog niet klopt.
  useEffect(() => {
    if (s?.ok) klaar.current?.focus();
    else if (s?.veld) (form.current?.elements.namedItem(s.veld) as HTMLElement | null)?.focus();
  }, [s]);

  if (s?.ok) {
    return (
      <div className="notice" role="status" tabIndex={-1} ref={klaar}>
        <p><strong>Je bericht is verstuurd.</strong> We antwoorden meestal binnen 2 werkdagen, op {v?.email}. Niets gekregen? Kijk dan ook bij je spam.</p>
      </div>
    );
  }

  const mis = (veld: string) => (s?.veld === veld ? { 'aria-invalid': true, 'aria-describedby': 'contact-fout' } : {});
  return (
    // Met onSubmit blijft de tekst staan als er iets misgaat. Zonder JavaScript werkt action gewoon.
    <form ref={form} action={actie} className="kl-form" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      startTransition(() => actie(fd));
    }}>
      <label htmlFor="onderwerp">Waar gaat het over?</label>
      <select id="onderwerp" name="onderwerp" required key={v?.onderwerp} defaultValue={v?.onderwerp ?? ''} onChange={(e) => setOnderwerp(e.target.value)} {...mis('onderwerp')}>
        <option value="" disabled>Kies een onderwerp</option>
        {Object.entries(ONDERWERPEN).map(([k, tekst]) => <option key={k} value={k}>{tekst}</option>)}
      </select>
      {onderwerp === 'bezwaar' && <p className="form-note">Gebruik als het kan een e-mailadres van je website, zoals info@jouwsite.nl. Zo weten we dat de site van jou is.</p>}
      <label htmlFor="naam">Je naam <span className="kl-mag">(mag leeg)</span></label>
      <input id="naam" name="naam" autoComplete="name" maxLength={MAX.naam} defaultValue={v?.naam} />
      <label htmlFor="email">Je e-mailadres</label>
      <input id="email" name="email" type="email" required autoComplete="email" maxLength={MAX.email} defaultValue={v?.email} {...mis('email')} />
      <label htmlFor="website">Om welke website gaat het? {onderwerp !== 'bezwaar' && <span className="kl-mag">(mag leeg)</span>}</label>
      <input id="website" name="website" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="jouwsite.nl" required={onderwerp === 'bezwaar'} maxLength={MAX.website} defaultValue={v?.website} {...mis('website')} />
      <label htmlFor="bericht">Je bericht</label>
      <textarea id="bericht" name="bericht" rows={7} required maxLength={MAX.bericht} defaultValue={v?.bericht} {...mis('bericht')} />
      <p className="form-note">Stuur geen wachtwoorden mee. Die hebben we nooit nodig.</p>
      <div hidden><label htmlFor="hw_extra">Laat dit veld leeg</label><input id="hw_extra" name="hw_extra" tabIndex={-1} autoComplete="off" /></div>
      {s?.fout && <p className="form-error" role="alert" id="contact-fout">{s.fout}</p>}
      <button className="btn" disabled={bezig}>{bezig ? 'Versturen…' : 'Verstuur bericht'}</button>
    </form>
  );
}
