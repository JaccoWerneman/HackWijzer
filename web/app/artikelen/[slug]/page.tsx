import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARTICLES, getArticle } from '@/lib/articles';
import { ScanForm } from '@/components/ScanForm';
import { ArtikelKaart } from '@/components/ArtikelKaart';
import { CijferRij } from '@/components/artikel';
import { TocInklap } from '@/components/TocInklap';
import { Illustratie, leestijd, themaVan } from '@/lib/themas';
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
  const t = themaVan(a.thema);
  const min = leestijd(a.slug);
  const zelfde = ARTICLES.filter((x) => x.slug !== a.slug && x.thema === a.thema);
  const gekozen = (a.leesOok ?? []).flatMap((s) => getArticle(s) ?? []);
  const nieuwste = ARTICLES.filter((x) => x.slug !== a.slug).sort((x, y) => (y.gepubliceerd ?? '').localeCompare(x.gepubliceerd ?? ''));
  const leesOok = [...new Set([...gekozen, ...zelfde, ...nieuwste])].slice(0, 3);
  return (
    <article className="wrap article">
      <nav className="crumbs" aria-label="Kruimelpad"><Link href="/">Home</Link> › <Link href="/artikelen">Artikelen</Link></nav>
      <header className="ak-kop">
        <div className="ak-kop-tekst">
          <p className="ak-thema">{t.label}</p>
          <h1>{a.titel}</h1>
          <p className="ak-kop-meta">Door {SITE.eigenaar}{min && <> · {min} min lezen</>} · gecontroleerd {a.bijgewerkt}</p>
        </div>
        <div className="ak-kop-beeld" style={{ background: t.bg }}><Illustratie thema={a.thema} /></div>
      </header>
      <div className="article-body">
        {a.inhoud()}
        <div className="scan-box ak-slot">
          <div>
            <h2>Hoe veilig is jouw website?</h2>
            <p>Doe de gratis scan en krijg binnen een minuut een cijfer van A tot F, met uitleg per punt.</p>
            <CijferRij />
          </div>
          <ScanForm />
        </div>
        <div className="author">Geschreven door {SITE.eigenaar}, maker van Hackwijzer. Hackwijzer maakt website-beveiliging begrijpelijk voor iedereen zonder IT-afdeling.</div>
      </div>
      <section className="ak-leesook" aria-labelledby="leesook">
        <h2 id="leesook">Lees ook</h2>
        <div className="ak-kaarten">
          {leesOok.map((x) => <ArtikelKaart key={x.slug} a={x} kop="h3" />)}
        </div>
      </section>
      <TocInklap />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
