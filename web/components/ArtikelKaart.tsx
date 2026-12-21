import Link from 'next/link';
import type { Article } from '@/lib/articles';
import { Illustratie, leestijd, themaVan } from '@/lib/themas';

/** Kaart van een artikel: gekleurd vlak met illustratie, thema, leestijd, titel en 2 regels tekst. */
export function ArtikelKaart({ a, kop = 'h2' }: { a: Article; kop?: 'h2' | 'h3' }) {
  const t = themaVan(a.thema);
  const min = leestijd(a.slug);
  const H = kop;
  return (
    <Link href={`/artikelen/${a.slug}`} className="ak-kaart">
      <div className="ak-kaart-beeld" style={{ background: t.bg }}><Illustratie thema={a.thema} /></div>
      <div className="ak-kaart-tekst">
        <p className="ak-kaart-meta"><span style={{ color: t.ac }}>{t.label}</span>{min && <span>{min} min lezen</span>}</p>
        <H>{a.titel}</H>
        <p className="ak-kaart-oms">{a.omschrijving}</p>
      </div>
    </Link>
  );
}
