import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AANBOD, verkoopAan, type Product } from '@/lib/aanbod';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { huidigeKlant } from '@/lib/klant/sessie';
import { BestelForm } from './BestelForm';
import { magBestellen } from './mag';
import '../account/account.css';

export const metadata: Metadata = { title: 'Volledige check bestellen', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ url?: string; product?: string }> }) {
  if (!(await magBestellen())) notFound();
  const sp = await searchParams;
  const klant = await huidigeKlant();
  const host = normalizeHost(sp.url).host ?? '';
  const [gehad] = klant && host ? await db()`select 1 from hackwijzer.bestellingen where klant_id = ${klant.id} and hostnaam = ${host} and status = 'betaald' and herroepen_op is null` : [];
  const product = (sp.product && Object.hasOwn(AANBOD, sp.product) && (sp.product !== 'maand' || gehad) ? sp.product : gehad ? 'jaar' : 'eenmalig') as Product;
  return (
    <div className="wrap kl-smal page">
      {!verkoopAan() && <div className="notice warn"><p><strong>Alleen jij ziet deze pagina.</strong> Je bent ingelogd als beheerder en de verkoop staat nog uit.</p></div>}
      <h1>Laat je website volledig controleren</h1>
      <p>Na je bestelling laat je zien dat de website van jou is. Daarna start de check, en krijg je per probleem een stappenplan.</p>
      <BestelForm email={klant?.email ?? null} url={host} product={product} maandMag={Boolean(gehad)} />
      {!klant && <p className="form-note">Heb je al een account? <Link href="/inloggen">Log eerst in</Link>, dan kun je ook voor bewaking per maand kiezen.</p>}
    </div>
  );
}
