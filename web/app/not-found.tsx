import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Pagina niet gevonden', robots: { index: false, follow: true } };
export default function NotFound() {
  return (
    <div className="wrap narrow page">
      <h1>Deze pagina bestaat niet</h1>
      <p>Misschien is de link verkeerd overgenomen. <Link href="/">Ga naar de gratis scan</Link> of bekijk de <Link href="/artikelen">artikelen</Link>.</p>
    </div>
  );
}
