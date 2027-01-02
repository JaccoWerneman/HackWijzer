'use client';
import { useId, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';

export function ScanForm({ autoFocus = false, label = 'Controleer mijn website', notitie = true, start = '' }: { autoFocus?: boolean; label?: string; /** @deprecated id's zijn nu altijd uniek via useId */ naam?: string; notitie?: boolean; /** vooraf ingevuld webadres */ start?: string }) {
  const router = useRouter();
  const pad = usePathname();
  const naam = `scan${useId().replace(/:/g, '')}`;
  const [url, setUrl] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [melding, setMelding] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMelding(null);
    try {
      const j = await stuur<{ id: string }>('/api/scan', { url });
      // Binnen een uur krijg je dezelfde uitslag terug. Sta je daar al, dan verandert de pagina niet en moeten we het zeggen.
      if (pad === `/rapport/${j.id}`) {
        setMelding('Je bekijkt deze uitslag al. Een nieuwe scan van deze website kan een uur na de vorige.');
        setBusy(false);
        return;
      }
      router.push(`/rapport/${j.id}`);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="scan-form-wrap" onSubmit={submit} noValidate>
      <div className="scan-form">
        <label htmlFor={`${naam}-url`} className="sr-only">Webadres van je website</label>
        <input id={`${naam}-url`} name="url" type="text" inputMode="url" autoComplete="url" placeholder="jouwwebsite.nl"
          value={url} onChange={(e) => setUrl(e.target.value)} autoFocus={autoFocus} required aria-describedby={notitie ? `${naam}-note` : undefined} />
        <button className="btn btn-green" type="submit" disabled={busy}>{busy ? 'Even geduld…' : label}</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {melding && <p className="form-note" role="status">{melding}</p>}
      {notitie && <p className="form-note" id={`${naam}-note`}>Gratis, zonder account. We kijken alleen naar wat van buitenaf zichtbaar is. Er gelden <a href="/voorwaarden">voorwaarden</a>.</p>}
    </form>
  );
}
