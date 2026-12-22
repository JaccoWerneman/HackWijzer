import type { Metadata } from 'next';
import { huidigeKlant } from '@/lib/klant/sessie';
import { SITE } from '@/lib/site';
import { HerroepForm } from './HerroepForm';
import '../account/account.css';

export const metadata: Metadata = { title: 'Aankoop ongedaan maken', robots: { index: false, follow: true } };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ nummer?: string }> }) {
  const { nummer } = await searchParams;
  const k = await huidigeKlant();
  return (
    <div className="wrap kl-smal page">
      <h1>Aankoop ongedaan maken</h1>
      <p>Binnen 14 dagen na je bestelling kun je je aankoop zonder reden ongedaan maken. Je hoeft er niet voor in te loggen. Je toegang tot nieuwe checks stopt meteen en je krijgt het hele bedrag terug.</p>
      <HerroepForm nummer={nummer?.replace(/\D/g, '')} email={k?.email} />
      <p className="form-note">Je bestelnummer staat in de bevestigingsmail en in je account. Kom je er niet uit? Mail <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
    </div>
  );
}
