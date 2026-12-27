'use client';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState, useTransition } from 'react';
import { accountVerwijderenAction, checkAction, taakAction, websiteToevoegenAction, websiteWeghalenAction } from './actions';

export function ToevoegForm() {
  const [s, actie, bezig] = useActionState(websiteToevoegenAction, null);
  return (
    <form action={actie} className="kl-rij-form">
      <label htmlFor="nieuwe-url" className="sr-only">Webadres</label>
      <input id="nieuwe-url" name="url" required placeholder="anderewebsite.nl" autoCapitalize="none" spellCheck={false} />
      <button className="btn btn-ghost" disabled={bezig}>Website toevoegen</button>
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
    </form>
  );
}

export function CheckKnop({ id, label }: { id: string; label: string }) {
  const [s, actie, bezig] = useActionState(checkAction, null);
  return (
    <form action={actie}>
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-green" disabled={bezig}>{bezig ? 'Even geduld…' : label}</button>
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
    </form>
  );
}

export function WeghalenForm({ id, hostnaam, betaaldTot }: { id: string; hostnaam: string; betaaldTot: string | null }) {
  const [s, actie, bezig] = useActionState(websiteWeghalenAction, null);
  return (
    <form action={actie} className="kl-form">
      <input type="hidden" name="id" value={id} />
      <label className="kl-vink"><input type="checkbox" name="zeker" value="ja" /><span>Verwijder {hostnaam} met alle rapporten.{betaaldTot ? ` De bewaking is betaald tot ${betaaldTot} en stopt dan meteen. Voor de tijd die over is, krijg je geen geld terug.` : ' Loopt er bewaking, dan stopt die ook.'}</span></label>
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      <button className="btn btn-ghost" disabled={bezig}>Website verwijderen</button>
    </form>
  );
}

export function AccountWegForm() {
  const [s, actie, bezig] = useActionState(accountVerwijderenAction, null);
  return (
    <form action={actie} className="kl-form">
      <label htmlFor="weg-email">Typ je e-mailadres over om je account en alle rapporten te verwijderen</label>
      <input id="weg-email" name="email" type="email" required autoComplete="off" />
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
      <button className="btn btn-ghost" disabled={bezig}>Account verwijderen</button>
    </form>
  );
}

/** Ververst de pagina zodra het bewijs of de check klaar is. */
export function Voortgang({ id, tekst }: { id: string; tekst: string }) {
  const router = useRouter();
  const [stap, setStap] = useState<string | null>(null);
  useEffect(() => {
    let stop = false, n = 0;
    let t: ReturnType<typeof setTimeout>;
    const kijk = async () => {
      try {
        const r = await fetch(`/api/account/${id}`, { cache: 'no-store' });
        const j = await r.json();
        if (stop) return;
        if (r.status === 401 || (r.ok && !j.bezig)) { router.refresh(); return; }
        setStap(j.stap ?? null);
      } catch { /* even geen verbinding: gewoon opnieuw */ }
      if (!stop) t = setTimeout(kijk, n++ < 60 ? 2000 : 8000);
    };
    t = setTimeout(kijk, 1500);
    return () => { stop = true; clearTimeout(t); };
  }, [id, router]);
  return <div className="kl-voortgang" aria-live="polite"><div className="spinner" /><p>{stap ? `${stap}…` : tekst}</p></div>;
}

export function Kopieer({ tekst, label, klaar = 'Gekopieerd', className = 'btn btn-ghost' }: { tekst: string; label: string; klaar?: string; className?: string }) {
  const [stand, setStand] = useState<'' | 'ok' | 'fout'>('');
  return (
    <button type="button" className={className} onClick={() => (navigator.clipboard ? navigator.clipboard.writeText(tekst) : Promise.reject()).then(() => setStand('ok'), () => setStand('fout'))}>
      {stand === 'ok' ? klaar : stand === 'fout' ? 'Kopiëren lukte niet' : label}
    </button>
  );
}

export function Gedaan({ websiteId, sleutel, start }: { websiteId: string; sleutel: string; start: boolean }) {
  const [aan, setAan] = useState(start);
  const [, begin] = useTransition();
  return (
    <label className="kl-vink kl-gedaan">
      <input type="checkbox" checked={aan} onChange={(e) => { const v = e.target.checked; setAan(v); begin(async () => { try { await taakAction(websiteId, sleutel, v); } catch { setAan(!v); } }); }} />
      <span>Dit heb ik gedaan</span>
    </label>
  );
}

export function Printen() {
  return <button type="button" className="btn btn-ghost" onClick={() => { document.querySelectorAll('details.finding').forEach((d) => d.setAttribute('open', '')); window.print(); }}>Bewaar als pdf</button>;
}
