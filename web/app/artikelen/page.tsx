import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLES } from '@/lib/articles';

export const metadata: Metadata = {
  title: 'Website-beveiliging in gewone taal: artikelen',
  description: 'Uitleg over gehackte websites, het slotje, zwakke plekken en kosten van beveiliging. Zonder vakjargon, voor ondernemers en particulieren.',
  alternates: { canonical: '/artikelen' },
};

export default function Page() {
  return (
    <div className="wrap page">
      <h1>Artikelen</h1>
      <p className="lead">Website-beveiliging in gewone taal: wat er mis kan gaan, waarom het belangrijk is en wat je eraan kunt doen.</p>
      <div className="cards">
        {ARTICLES.map((a) => (
          <Link key={a.slug} href={`/artikelen/${a.slug}`} className="card">
            <h2 className="card-title">{a.titel}</h2>
            <p>{a.omschrijving}</p>
            <span className="more">Lees verder →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
