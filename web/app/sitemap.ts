import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/lib/articles';
import { SITE } from '@/lib/site';

// Datum van de laatste echte wijziging per vaste pagina. Pas hem aan als je de pagina wijzigt.
const PAGINAS: Record<string, string> = {
  bewaking: '2027-01-02',
  'is-deze-website-te-vertrouwen': '2026-12-25',
  voorbeeld: '2027-01-02',
  'voor-webbouwers': '2026-12-27',
  badge: '2026-12-22',
  over: '2026-12-21',
  scanner: '2026-12-27',
  'veelgestelde-vragen': '2026-12-27',
  contact: '2027-01-02',
  privacy: '2027-01-02',
  voorwaarden: '2026-12-27',
};
const STARTPAGINA = '2026-12-27';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, lastModified: new Date(STARTPAGINA), priority: 1 },
    { url: `${SITE.url}/artikelen`, lastModified: new Date(ARTICLES.map((a) => a.iso).sort().at(-1)!) },
    ...ARTICLES.map((a) => ({ url: `${SITE.url}/artikelen/${a.slug}`, lastModified: new Date(a.iso), priority: 0.8 })),
    ...Object.entries(PAGINAS).map(([p, datum]) => ({ url: `${SITE.url}/${p}`, lastModified: new Date(datum), priority: 0.4 })),
  ];
}
