import type { Metadata } from 'next';
import Link from 'next/link';
import { Fragment } from 'react';
import { ARTICLES, type Article } from '@/lib/articles';
import { onderwerpVan, leestijd } from '@/lib/onderwerpen';
import { Icon } from '@/components/HomeExtras';
import { ScanForm } from '@/components/ScanForm';

export const metadata: Metadata = {
  title: 'Website-beveiliging in gewone taal: artikelen',
  description: 'Uitleg over gehackte websites, het slotje, zwakke plekken en kosten van beveiliging. Zonder vakjargon, voor ondernemers en particulieren.',
  alternates: { canonical: '/artikelen' },
};

const START = '2026-12-19';

function Tegel({ a, groot = false }: { a: Article; groot?: boolean }) {
  const o = onderwerpVan(a.onderwerp);
  const I = Icon[o.icoon as keyof typeof Icon] ?? Icon.boek;
  return (
    <div className={groot ? 'art-tegel groot' : 'art-tegel'} style={{ background: o.zacht, color: o.kleur }} aria-hidden="true">
      <I />
    </div>
  );
}

function Meta({ a }: { a: Article }) {
  const o = onderwerpVan(a.onderwerp);
  const min = leestijd(a.slug);
  return (
    <p className="art-meta">
      <span className="art-label" style={{ color: o.kleur }}>{o.label}</span>
      {min && <span>{min} min lezen</span>}
    </p>
  );
}

export default function Page() {
  const opDatum = [...ARTICLES].sort((x, y) => (y.gepubliceerd ?? START).localeCompare(x.gepubliceerd ?? START));
  const uitgelicht = opDatum[0];
  const rest = ARTICLES.filter((a) => a.slug !== uitgelicht.slug);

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
        <Link href={`/artikelen/${uitgelicht.slug}`} className="art-uit">
          <Tegel a={uitgelicht} groot />
          <div className="art-uit-tekst">
            <p className="art-nieuw">Nieuwste artikel</p>
            <h2>{uitgelicht.titel}</h2>
            <p className="art-oms">{uitgelicht.omschrijving}</p>
            <Meta a={uitgelicht} />
            <span className="more">Lees verder →</span>
          </div>
        </Link>

        <div className="art-grid">
          {rest.map((a, i) => (
            <Fragment key={a.slug}>
              {i === 3 && (
                <div className="art-scan">
                  <div>
                    <h2>Hoe staat jouw website ervoor?</h2>
                    <p>Lezen is goed, zelf kijken is beter. De gratis scan geeft je in een minuut een cijfer en per punt wat je kunt doen.</p>
                  </div>
                  <div className="h2-form"><ScanForm naam="scan-art" notitie={false} /></div>
                </div>
              )}
              <Link href={`/artikelen/${a.slug}`} className="art-kaart">
                <Tegel a={a} />
                <Meta a={a} />
                <h2>{a.titel}</h2>
                <p className="art-oms">{a.omschrijving}</p>
                <span className="more">Lees verder →</span>
              </Link>
            </Fragment>
          ))}
        </div>
      </div>
    </>
  );
}
