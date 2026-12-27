import 'server-only';
// Kleine laag om de API van Mollie (https://docs.mollie.com). Alleen lib/betaling.ts gebruikt dit.

type Bedrag = { currency: string; value: string };
export type MollieBetaling = {
  id: string; mode: 'test' | 'live'; status: 'open' | 'pending' | 'authorized' | 'paid' | 'canceled' | 'expired' | 'failed';
  amount: Bedrag; amountRefunded?: Bedrag; amountChargedBack?: Bedrag;
  subscriptionId?: string; metadata?: { bestelling?: string } | null; _links: { checkout?: { href: string } };
};
export type MollieAbonnement = { id: string; status: 'pending' | 'active' | 'canceled' | 'suspended' | 'completed' };

export class MollieFout extends Error {
  status: number;
  constructor(status: number, uitleg: string) { super(`Mollie ${status}: ${uitleg}`); this.status = status; }
}

const sleutel = () => process.env.MOLLIE_API_KEY?.trim() ?? '';
/** Leeg als er geen (geldige) sleutel is ingevuld. */
export const mollieModus = () => (sleutel().startsWith('live_') ? 'live' : sleutel().startsWith('test_') ? 'test' : null);
export const bedrag = (cent: number): Bedrag => ({ currency: 'EUR', value: (cent / 100).toFixed(2) });

/** eenmalig: herhaal je dezelfde opdracht binnen een uur, dan voert Mollie hem maar één keer uit. */
export async function mollie<T>(methode: 'GET' | 'POST' | 'DELETE', pad: string, body?: object, eenmalig?: string): Promise<T> {
  const r = await fetch(`https://api.mollie.com/v2${pad}`, {
    method: methode, cache: 'no-store', signal: AbortSignal.timeout(6000),
    headers: { authorization: `Bearer ${sleutel()}`, ...(body ? { 'content-type': 'application/json' } : {}), ...(eenmalig ? { 'idempotency-key': eenmalig } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const tekst = await r.text();
  if (!r.ok) {
    let uitleg = '';
    try { uitleg = JSON.parse(tekst).detail ?? ''; } catch { /* geen JSON */ }
    throw new MollieFout(r.status, uitleg.slice(0, 200));
  }
  return (tekst ? JSON.parse(tekst) : null) as T;
}

/** Als mollie(), maar null als Mollie dit niet (meer) kent. */
export const mollieOfNull = <T,>(pad: string) => mollie<T>('GET', pad).catch((e) => {
  if (e instanceof MollieFout && (e.status === 404 || e.status === 410)) return null;
  throw e;
});
