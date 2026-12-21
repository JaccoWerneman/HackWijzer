import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ARTICLES, getArticle } from '@/lib/articles';
import { ScanForm } from '@/components/ScanForm';
import { SITE } from '@/lib/site';

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.seotitel ?? a.titel,
    description: a.omschrijving,
    alternates: { canonical: `/artikelen/${a.slug}` },
    openGraph: { title: a.titel, description: a.omschrijving, type: 'article' },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.titel, description: a.omschrijving,
    inLanguage: 'nl-NL', dateModified: a.iso, author: { '@type': 'Person', name: SITE.eigenaar },
    publisher: { '@type': 'Organization', name: 'Hackwijzer', url: SITE.url },
  };
  return (
    <article className="wrap narrow article">
      <h1>{a.titel}</h1>
      <div className="meta">Laatst gecontroleerd op {a.bijgewerkt}</div>
      {a.inhoud()}
      <div className="scan-box">
        <h2>Hoe veilig is jouw website?</h2>
        <p>Doe de gratis scan en krijg binnen een minuut een cijfer van A tot F, met uitleg per punt.</p>
        <ScanForm />
      </div>
      <div className="author">Geschreven door {SITE.eigenaar}, maker van Hackwijzer. Hackwijzer maakt website-beveiliging begrijpelijk voor iedereen zonder IT-afdeling.</div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
