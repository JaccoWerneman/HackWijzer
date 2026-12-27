import type { Metadata } from 'next';
import Link from 'next/link';
import { getHerscan } from '@/lib/herscan';
import { afmeldAction } from '../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Afmelden', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const h = await getHerscan(token);
  if (!h) {
    return (
      <div className="wrap narrow page">
        <h1>Je bent afgemeld</h1>
        <p>Je aanmelding is gewist. Je krijgt hierover geen mail meer van ons.</p>
        <p>Je kunt je site altijd zelf opnieuw <Link href="/#scan">gratis scannen</Link>.</p>
      </div>
    );
  }
  return (
    <div className="wrap narrow page">
      <h1>Afmelden voor {h.hostnaam}</h1>
      <p>{h.status === 'actief' ? 'We stoppen dan met de maandelijkse scan en wissen je aanmelding. Je krijgt ook geen bericht meer over de volledige check voor deze website.' : 'We wissen dan je e-mailadres en zetten de maandelijkse scan niet aan.'}</p>
      <form action={afmeldAction}><input type="hidden" name="token" value={token} /><button className="btn btn-green">Meld me af</button></form>
    </div>
  );
}
