'use client';
import { useState } from 'react';

/** Persoonlijk bericht onder de kop van het rapport (children). Wordt nergens opgeslagen. */
export function Bericht({ children }: { children: React.ReactNode }) {
  const [t, setT] = useState('');
  return (
    <>
      <div className="kr-bericht no-print">
        <label htmlFor="kr-tekst">Bericht aan je klant (mag leeg, wordt niet bewaard)</label>
        <textarea id="kr-tekst" rows={3} maxLength={1500} value={t} onChange={(e) => setT(e.target.value)} placeholder="Bijvoorbeeld wat jullie deze maand hebben bijgewerkt." />
        <button type="button" className="btn btn-green" onClick={() => window.print()}>Bewaar als pdf</button>
      </div>
      {children}
      {t.trim() && <p className="kr-toelichting">{t}</p>}
    </>
  );
}
