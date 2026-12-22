import Link from 'next/link';
import { redirect } from 'next/navigation';
import { instellingenVan } from '@/lib/klant/bewaking';
import { eisKlant } from '@/lib/klant/sessie';
import { HuisstijlForm } from './HuisstijlForm';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const i = await instellingenVan((await eisKlant()).id);
  if (!i.bureau) redirect('/voor-webbouwers');
  return (
    <div className="wrap page kl kl-smal">
      <p className="crumbs"><Link href="/account">Mijn websites</Link></p>
      <h1>Rapport met je eigen logo</h1>
      <p>Bij elke website met een volledige check vind je de knop &quot;Rapport voor je klant&quot;. Je klant ziet daarop jouw naam en logo.</p>
      <HuisstijlForm naam={i.naam} contact={i.contact} logo={i.logo} />
    </div>
  );
}
