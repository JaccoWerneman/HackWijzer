'use client';
import { useActionState } from 'react';
import { betaalAction } from './actions';

export function BetaalForm({ id }: { id: string }) {
  const [s, actie, bezig] = useActionState(betaalAction, null);
  return (
    <form action={actie}>
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-green" disabled={bezig}>{bezig ? 'Even geduld…' : 'Betaal nu'}</button>
      {s?.fout && <p className="form-error" role="alert">{s.fout}</p>}
    </form>
  );
}
