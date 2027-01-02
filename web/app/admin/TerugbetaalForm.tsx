'use client';
import { useActionState } from 'react';
import { mollieTerugAction } from './klant-actions';

/** Er gaat echt geld weg, dus eerst openklappen en dan bevestigen. */
export function TerugbetaalForm({ id, bedrag }: { id: string; bedrag: string }) {
  const [s, actie, bezig] = useActionState(mollieTerugAction, null);
  return (
    <details>
      <summary className="bh-link danger">Betaal terug</summary>
      <form action={actie}>
        <input type="hidden" name="id" value={id} />
        <button className="bh-link danger" disabled={bezig}>{bezig ? 'Even geduld…' : `Ja, ${bedrag} terug via Mollie`}</button>
        {s?.fout && <p className="bh-muted" role="alert">{s.fout}</p>}
      </form>
    </details>
  );
}
