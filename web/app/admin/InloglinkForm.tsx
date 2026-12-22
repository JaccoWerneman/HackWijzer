'use client';
import { useActionState } from 'react';
import { inloglinkAction } from './klant-actions';

export function InloglinkForm({ id }: { id: string }) {
  const [s, actie, bezig] = useActionState(inloglinkAction, null);
  if (s?.link) return <input readOnly value={s.link} aria-label="Inloglink, 30 minuten geldig" onFocus={(e) => e.currentTarget.select()} style={{ width: '100%' }} />;
  return <form action={actie}><input type="hidden" name="id" value={id} /><button className="bh-link" disabled={bezig}>Maak inloglink</button></form>;
}
