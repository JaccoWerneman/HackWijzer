import type { Metadata } from 'next';
import { Report } from './Report';

export const metadata: Metadata = {
  title: 'Je veiligheidsrapport',
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Report id={id} />;
}
