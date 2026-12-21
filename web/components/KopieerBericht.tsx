'use client';
import { useState } from 'react';

/** Knop die de tekst van het omringende <Bericht> kopieert. */
export function KopieerBericht() {
  const [klaar, setKlaar] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-green ak-kopieer"
      onClick={async (e) => {
        const tekst = (e.currentTarget.closest('.ak-bericht')?.querySelector('.ak-bericht-tekst') as HTMLElement | null)?.innerText ?? '';
        try { await navigator.clipboard.writeText(tekst.trim()); setKlaar(true); setTimeout(() => setKlaar(false), 2500); } catch { /* geen klembord */ }
      }}
    >
      {klaar ? 'Gekopieerd' : 'Kopieer bericht'}
    </button>
  );
}
