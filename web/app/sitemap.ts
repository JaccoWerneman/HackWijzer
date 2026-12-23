import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/lib/articles';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date('2026-12-19');
  return [
    { url: SITE.url, lastModified: now, priority: 1 },
    { url: `${SITE.url}/artikelen`, lastModified: now },
    ...ARTICLES.map((a) => ({ url: `${SITE.url}/artikelen/${a.slug}`, lastModified: new Date(a.iso), priority: 0.8 })),
    ...['voorbeeld', 'voor-webbouwers', 'badge', 'over', 'scanner', 'veelgestelde-vragen', 'contact', 'privacy', 'voorwaarden'].map((p) => ({ url: `${SITE.url}/${p}`, lastModified: now, priority: 0.4 })),
  ];
}
