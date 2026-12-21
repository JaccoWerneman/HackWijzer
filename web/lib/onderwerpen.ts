// Onderwerpen voor de artikelpagina: label, kleur en icoon per artikel.
// Een artikel zonder `onderwerp` krijgt automatisch 'basis'.
import fs from 'node:fs';
import path from 'node:path';

export const ONDERWERPEN = {
  basis: { label: 'Basis', kleur: '#10B981', zacht: '#ECFDF5', icoon: 'schild' },
  gehackt: { label: 'Gehackt?', kleur: '#E11D48', zacht: '#FFF1F2', icoon: 'alarm' },
  slotje: { label: 'Slotje en https', kleur: '#0EA5E9', zacht: '#F0F9FF', icoon: 'slot' },
  lekken: { label: 'Zwakke plekken', kleur: '#F59E0B', zacht: '#FFFBEB', icoon: 'update' },
  kosten: { label: 'Kosten', kleur: '#8B5CF6', zacht: '#F5F3FF', icoon: 'euro' },
  wordpress: { label: 'WordPress', kleur: '#2563EB', zacht: '#EFF6FF', icoon: 'wereld' },
  mail: { label: 'Mail', kleur: '#14B8A6', zacht: '#F0FDFA', icoon: 'mail' },
  instellingen: { label: 'Serverinstellingen', kleur: '#475569', zacht: '#F1F5F9', icoon: 'server' },
} as const;

export type Onderwerp = keyof typeof ONDERWERPEN;

export function onderwerpVan(o?: string) {
  return ONDERWERPEN[(o && o in ONDERWERPEN ? o : 'basis') as Onderwerp];
}

let cache: Record<string, number> | null = null;

/** Leestijd in minuten (220 woorden per minuut), geteld uit de bron van lib/articles.tsx. Null als dat niet lukt. */
export function leestijd(slug: string): number | null {
  if (!cache) {
    cache = {};
    try {
      const src = fs.readFileSync(path.join(process.cwd(), 'lib', 'articles.tsx'), 'utf8');
      const delen = src.split(/\n\s*slug: '/).slice(1);
      for (const d of delen) {
        const s = d.slice(0, d.indexOf("'"));
        const i = d.indexOf('inhoud:');
        if (i < 0) continue;
        const tekst = d.slice(i).replace(/<[^>]+>/g, ' ').replace(/[{}()=>&;]/g, ' ');
        cache[s] = Math.max(1, Math.round(tekst.split(/\s+/).filter((w) => /[a-zA-Z]/.test(w)).length / 220));
      }
    } catch { /* geen bron beschikbaar: geen leestijd tonen */ }
  }
  return cache[slug] ?? null;
}
