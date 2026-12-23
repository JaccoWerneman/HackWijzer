import type { Metadata } from 'next';
import { Report } from '@/app/rapport/[id]/Report';
import { verkoopAan } from '@/lib/aanbod';
import { VOORBEELD_SCAN } from '@/lib/voorbeeld';

export const metadata: Metadata = {
  title: 'Voorbeeldrapport: zo ziet je veiligheidsrapport eruit',
  description: 'Bekijk een volledig voorbeeld van een Hackwijzer-rapport: cijfer van A tot F, uitleg per punt, wat het oplossen oplevert en een bericht voor je webbouwer.',
  alternates: { canonical: '/voorbeeld' },
};

export default function Page() {
  return <Report id="voorbeeld" initial={VOORBEELD_SCAN} voorbeeld verkoop={verkoopAan()} />;
}
