import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { verkoopAan } from '@/lib/aanbod';
import { herscanAan } from '@/lib/herscan';
import { getScan } from '@/lib/scans';
import { Report, type Scan } from './Report';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Je veiligheidsrapport',
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scan = (await getScan(id)) as Scan | null;
  if (!scan) notFound();
  return <Report id={id} initial={scan} verkoop={verkoopAan()} herscan={await herscanAan()} />;
}
