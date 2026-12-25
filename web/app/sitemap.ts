import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/lib/articles';
import { SITE } from '@/lib/site';

// Datum van de laatste echte wijziging per vaste pagina. Pas hem aan als je de pagina wijzigt.
const PAGINAS: Record<string, string> = {
  'is-deze-website-te-vertrouwen': '2026-12-25',
  voorbeeld: '2026-12-23',
  'voor-webbouwers': '2026-12-23',
  badge: '2026-12-22',
  over: '2026-12-21',
  scanner: '2026-12-23',
  'veelgestelde-vragen': '2026-12-23',
  contact: '2026-12-23',
  privacy: '2026-12-23',
  voorwaarden: '2026-12-23',
};
const STARTPAGINA = '2026-12-23';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, lastModified: new Date(STARTPAGINA), priority: 1 },
    { url: `${SITE.url}/artikelen`, lastModified: new Date(ARTICLES.map((a) => a.iso).sort().at(-1)!) },
    ...ARTICLES.map((a) => ({ url: `${SITE.url}/artikelen/${a.slug}`, lastModified: new Date(a.iso), priority: 0.8 })),
    ...Object.entries(PAGINAS).map(([p, datum]) => ({ url: `${SITE.url}/${p}`, lastModified: new Date(datum), priority: 0.4 })),
  ];
}
