import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AANBOD, euro, type Product } from '@/lib/aanbod';
import { betalingAangesloten, kijkBetaling } from '@/lib/betaling';
import { db } from '@/lib/db';
import { UUID } from '@/lib/klant/winkel';
import { BetaalForm } from '../BetaalForm';
import '../../account/account.css';

export const metadata: Metadata = { title: 'Je bestelling', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const stand = await kijkBetaling(id).catch((e) => { console.error('betaling bekijken:', (e as Error).message); return null; });
  const aangesloten = await betalingAangesloten();
  const [b] = await db()`select nummer, hostnaam, product, bedrag_cent, status from hackwijzer.bestellingen where id = ${id}`;
  if (!b) notFound();
  const p = AANBOD[b.product as Product];
  return (
    <div className="wrap kl-smal page">
      {b.status === 'betaald' ? (
        <>
          <h1>Bedankt, je bestelling is binnen</h1>
          <p>We hebben je een mail gestuurd met een link naar je account. Daar laat je zien dat {b.hostnaam} van jou is. Daarna start de check.</p>
          <p><Link className="btn btn-green" href="/account">Naar mijn account</Link></p>
        </>
      ) : b.status === 'open' ? (
        <>
          <h1>{stand === 'pending' || stand === 'authorized' ? 'We wachten op je betaling' : stand && stand !== 'open' ? 'De betaling is niet gelukt' : 'Je bestelling staat klaar'}</h1>
          {!aangesloten ? <p>Online betalen is nog niet aangesloten. Er is niets afgeschreven.</p>
            : stand === 'pending' || stand === 'authorized' ? <p>Je bank verwerkt de betaling nog. Je krijgt een mail zodra hij binnen is.</p>
            : <><p>{stand && stand !== 'open' ? 'Er is niets afgeschreven. Je kunt het opnieuw proberen.' : 'Je hebt nog niet betaald. Heb je net betaald, ververs deze pagina dan over een minuut.'}</p><BetaalForm id={id} /></>}
        </>
      ) : <><h1>Deze bestelling is gestopt</h1><p>Je kunt altijd een nieuwe bestelling plaatsen.</p></>}
      <p className="form-note">Bestelnummer {String(b.nummer)}: {p.naam.toLowerCase()} voor {b.hostnaam}, {euro(b.bedrag_cent)}.</p>
    </div>
  );
}
