import { ARTICLES, getArticle } from '@/lib/articles';
import { ogImage, OG_SIZE } from '@/lib/og';

export const alt = 'Artikel van Hackwijzer';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  return ogImage(a?.titel ?? 'Hackwijzer', 'Website-beveiliging in gewone taal');
}
