import type { Metadata } from 'next';
import Link from 'next/link';

// Next.js zet op 404-pagina's zelf al <meta name="robots" content="noindex">; daarom hier geen robots.
export const metadata: Metadata = { title: 'Pagina niet gevonden' };
export default function NotFound() {
  return (
    <div className="wrap narrow page">
      <h1>Deze pagina bestaat niet</h1>
      <p>Misschien is de link verkeerd overgenomen. <Link href="/">Ga naar de gratis scan</Link> of bekijk de <Link href="/artikelen">artikelen</Link>.</p>
    </div>
  );
}
