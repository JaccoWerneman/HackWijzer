'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { AANBOD, euro, JAAR_KORTING, JAAR_LOS, type Product } from '@/lib/aanbod';
import { bestelAction } from './actions';

export function BestelForm({ email, url, product, maandMag }: { email: string | null; url: string; product: Product; maandMag: boolean }) {
  const [s, actie, bezig] = useActionState(bestelAction, null);
  const [keuze, setKeuze] = useState<Product>(product);
  const opties: Product[] = maandMag ? ['jaar', 'maand', 'eenmalig'] : ['eenmalig', 'jaar'];
  return (
    <form action={actie} className="kl-form">
      <fieldset className="kl-keuzes">
        <legend>Wat wil je bestellen?</legend>
        {opties.map((p) => (
          <label key={p} className={`kl-keuze${keuze === p ? ' gekozen' : ''}`}>
            <input type="radio" name="product" value={p} checked={keuze === p} onChange={() => setKeuze(p)} />
            <span className="kl-keuze-tekst"><strong>{AANBOD[p].naam}</strong><span>{AANBOD[p].uitleg}</span></span>
            <span className="kl-keuze-prijs"><strong>{euro(AANBOD[p].cent)}</strong><span>{AANBOD[p].per}</span></span>
            {p === 'jaar' && <span className="kl-korting">{JAAR_KORTING}% korting. Los zou dit {euro(JAAR_LOS)} kosten.</span>}
          </label>
        ))}
      </fieldset>
      <label htmlFor="url">Website</label>
      <input id="url" name="url" required placeholder="jouwbedrijf.nl" autoCapitalize="none" spellCheck={false} defaultValue={s?.url ?? url} key={`u${s?.url}`} />
      {email ? <p className="form-note">Je bestelt als {email}.</p> : (
        <>
          <label htmlFor="email">E-mailadres</label>
          <input id="email" name="email" type="email" required autoComplete="email" defaultValue={s?.email} key={`e${s?.email}`} />
          <p className="form-note">Hiermee maken we je account. Je logt in met een link per mail, dus zonder wachtwoord.</p>
        </>
      )}
      <label className="kl-vink"><input type="checkbox" name="akkoord" value="ja" required />
        <span>De website is van mij of ik beheer hem met toestemming, en ik ga akkoord met de <Link href="/voorwaarden" target="_blank">voorwaarden</Link>. Je kunt je aankoop 14 dagen lang ongedaan maken.</span></label>
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      <button className="btn btn-green" disabled={bezig}>{bezig ? 'Even geduld…' : `Bestellen en ${euro(AANBOD[keuze].cent)} betalen`}</button>
      <p className="form-note">Prijzen zijn inclusief btw.{keuze === 'jaar' ? ' Een jaar stopt vanzelf; je zit nergens aan vast.' : keuze === 'maand' ? ' We schrijven dit elke maand automatisch af tot je opzegt. Opzeggen doe je zelf in je account.' : ''}</p>
    </form>
  );
}
