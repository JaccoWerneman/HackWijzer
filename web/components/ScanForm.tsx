'use client';
import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';

export function ScanForm({ autoFocus = false, label = 'Controleer mijn website', notitie = true, start = '' }: { autoFocus?: boolean; label?: string; /** @deprecated id's zijn nu altijd uniek via useId */ naam?: string; notitie?: boolean; /** vooraf ingevuld webadres */ start?: string }) {
  const router = useRouter();
  const naam = `scan${useId().replace(/:/g, '')}`;
  const [url, setUrl] = useState(start);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await fetch('/api/scan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.id) throw new Error(j.error || 'Er ging iets mis. Probeer het zo nog eens.');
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
      {notitie && <p className="form-note" id={`${naam}-note`}>Gratis, zonder account. We kijken alleen naar wat iedere bezoeker ook ziet.</p>}
    </form>
  );
}
