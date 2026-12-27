'use client';
import { useState } from 'react';

/** Knop die de tekst van het omringende <Bericht> kopieert. */
export function KopieerBericht() {
  const [klaar, setKlaar] = useState<'' | 'ja' | 'fout'>('');
  return (
    <button
      type="button"
      className="btn btn-green ak-kopieer"
      onClick={async (e) => {
        const vak = e.currentTarget.closest('.ak-bericht')?.querySelector('.ak-bericht-tekst') as HTMLElement | null;
        try { await navigator.clipboard.writeText((vak?.innerText ?? '').trim()); setKlaar('ja'); setTimeout(() => setKlaar(''), 2500); } catch {
          if (vak) getSelection()?.selectAllChildren(vak); // geen klembord: alvast geselecteerd
          setKlaar('fout');
        }
      }}
    >
      {klaar === 'ja' ? 'Gekopieerd' : klaar === 'fout' ? 'Lukt niet, kopieer het zelf' : 'Kopieer bericht'}
    </button>
  );
}
