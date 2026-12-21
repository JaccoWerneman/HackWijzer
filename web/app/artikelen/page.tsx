import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import { ARTICLES } from '@/lib/articles';
import { Illustratie, leestijd, themaVan } from '@/lib/themas';
import { ArtikelKaart } from '@/components/ArtikelKaart';
import { ScanForm } from '@/components/ScanForm';

export const metadata: Metadata = {
  title: 'Website-beveiliging in gewone taal: artikelen',
  description: 'Uitleg over gehackte websites, het slotje, zwakke plekken en kosten van beveiliging. Zonder vakjargon, voor ondernemers en particulieren.',
  alternates: { canonical: '/artikelen' },
};

const UITGELICHT = 'website-gehackt-controleren';

export default function Page() {
  const uit = ARTICLES.find((a) => a.slug === UITGELICHT) ?? ARTICLES[0];
  const rest = ARTICLES.filter((a) => a.slug !== uit.slug);
  const t = themaVan(uit.thema);
  const min = leestijd(uit.slug);

  return (
    <>
      <section className="art-kop">
        <div className="wrap">
          <p className="h2-kicker">Kennisbank</p>
          <h1>Website-beveiliging in gewone taal</h1>
          <p className="lead">Wat er mis kan gaan met je website, waarom het belangrijk is en wat je eraan kunt doen. Zonder vakjargon, met per onderwerp een bericht dat je zo naar je webbouwer kunt sturen.</p>
        </div>
      </section>

      <div className="wrap art-lijst">
        <Link href={`/artikelen/${uit.slug}`} className="art-uit">
          <div className="art-uit-beeld" style={{ background: t.bg }}><Illustratie thema={uit.thema} /></div>
          <div className="art-uit-tekst">
            <p className="ak-kaart-meta"><span style={{ color: t.ac }}>{t.label}</span>{min && <span>{min} min lezen</span>}</p>
            <h2>{uit.titel}</h2>
            <p className="art-oms">{uit.omschrijving}</p>
            <span className="more">Lees verder →</span>
          </div>
        </Link>

        <div className="ak-kaarten art-grid">
          {rest.map((a, i) => (
            <Fragment key={a.slug}>
              {i === 3 && (
                <div className="art-scan">
                  <div>
                    <h2>Hoe staat jouw website ervoor?</h2>
                    <p>Lezen is goed, zelf kijken is beter. De gratis scan geeft je in een minuut een cijfer en per punt wat je kunt doen.</p>
                  </div>
                  <div className="h2-form"><ScanForm notitie={false} /></div>
                </div>
              )}
              <ArtikelKaart a={a} />
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
