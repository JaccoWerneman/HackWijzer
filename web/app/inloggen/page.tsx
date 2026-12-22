import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { huidigeKlant } from '@/lib/klant/sessie';
import { verkoopAan } from '@/lib/aanbod';
import { InlogForm } from './InlogForm';
import '../account/account.css';

export const metadata: Metadata = { title: 'Inloggen', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ verlopen?: string }> }) {
  if (await huidigeKlant()) redirect('/account');
  const { verlopen } = await searchParams;
  return (
    <div className="wrap kl-smal page">
      <h1>Inloggen</h1>
      {verlopen && <div className="notice warn"><p>Deze link is al gebruikt of verlopen. Vraag hieronder een nieuwe aan.</p></div>}
      <p>Je krijgt een mail met een link waarmee je direct bent ingelogd. Je hebt dus geen wachtwoord nodig.</p>
      <InlogForm />
      <p className="form-note">{verkoopAan() ? 'Een account krijg je bij een bestelling.' : 'Een account hoort bij de volledige check. Die is binnenkort beschikbaar.'} De <Link href="/">gratis scan</Link> werkt zonder account.</p>
    </div>
  );
}
