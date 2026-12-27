/** Verstuurt json naar onze eigen server. Geeft bij een fout altijd een tekst die je aan de bezoeker kunt laten zien. */
export async function stuur<T = Record<string, unknown>>(url: string, body: unknown): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw new Error('Geen verbinding. Controleer je internet en probeer het opnieuw.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Er ging iets mis. Probeer het zo nog eens.');
  return j as T;
}
