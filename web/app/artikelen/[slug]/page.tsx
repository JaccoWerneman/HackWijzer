import type { Metadata } from 'next';
import Link from 'next/link';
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
  const url = `${SITE.url}/artikelen/${a.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article', headline: a.titel, description: a.omschrijving, inLanguage: 'nl-NL',
        datePublished: a.gepubliceerd ?? '2026-12-19', dateModified: a.iso,
        image: `${url}/opengraph-image`, mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: { '@type': 'Person', name: SITE.eigenaar, url: `${SITE.url}/over` },
        publisher: { '@type': 'Organization', '@id': `${SITE.url}/#organisatie`, name: 'Hackwijzer', url: SITE.url, logo: { '@type': 'ImageObject', url: `${SITE.url}/logo.png`, width: 512, height: 512 } },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Artikelen', item: `${SITE.url}/artikelen` },
          { '@type': 'ListItem', position: 3, name: a.titel, item: url },
        ],
      },
    ],
  };
  return (
    <article className="wrap narrow article">
      <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link> › <Link href="/artikelen">Artikelen</Link></nav>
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
