// Thema's van de artikelen: label, kleuren en één platte illustratie per thema.
// Elk artikel in lib/articles.tsx heeft een verplicht veld `thema`. Een nieuw thema
// voeg je hier toe (label, achtergrond, accent en tekening).
import fs from 'node:fs';
import path from 'node:path';
import type { ReactNode } from 'react';

type Teken = (bg: string, ac: string) => ReactNode;
type Thema = { label: string; bg: string; ac: string; beschrijving: string; teken: Teken };

const lijn = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const schild = 'M100 20 L150 38 V74 C150 106 129 125 100 136 C71 125 50 106 50 74 V38 Z';

export const THEMAS = {
  testen: {
    label: 'Testen', bg: '#D1FAE5', ac: '#047857', beschrijving: 'Schild met een vinkje',
    teken: (_bg, ac) => (<>
      <path d={schild} fill="#fff" stroke={ac} strokeWidth="6" {...{ strokeLinejoin: 'round' }} />
      <path d="M78 78 L94 94 L124 62" stroke={ac} strokeWidth="9" {...lijn} />
    </>),
  },
  gehackt: {
    label: 'Gehackt', bg: '#FEE2E2', ac: '#B91C1C', beschrijving: 'Browservenster met een vergrootglas en een uitroepteken',
    teken: (_bg, ac) => (<>
      <rect x="26" y="24" width="124" height="94" rx="10" fill="#fff" stroke={ac} strokeWidth="5" />
      <path d="M26 44 H150" stroke={ac} strokeWidth="5" />
      <circle cx="38" cy="34" r="3" fill={ac} /><circle cx="48" cy="34" r="3" fill={ac} /><circle cx="58" cy="34" r="3" fill={ac} />
      <rect x="40" y="58" width="56" height="7" rx="3.5" fill={ac} opacity=".3" />
      <rect x="40" y="72" width="44" height="7" rx="3.5" fill={ac} opacity=".3" />
      <rect x="40" y="86" width="50" height="7" rx="3.5" fill={ac} opacity=".3" />
      <circle cx="132" cy="98" r="24" fill="#fff" stroke={ac} strokeWidth="6" />
      <path d="M149 115 L170 136" stroke={ac} strokeWidth="10" {...lijn} />
      <path d="M132 86 V101" stroke={ac} strokeWidth="6" {...lijn} /><circle cx="132" cy="110" r="3.5" fill={ac} />
    </>),
  },
  slotje: {
    label: 'Het slotje', bg: '#DBEAFE', ac: '#1D4ED8', beschrijving: 'Adresbalk met een slotje',
    teken: (_bg, ac) => (<>
      <rect x="14" y="30" width="172" height="92" rx="12" fill="#fff" opacity=".55" />
      <rect x="22" y="57" width="156" height="38" rx="19" fill="#fff" stroke={ac} strokeWidth="5" />
      <rect x="38" y="72" width="18" height="14" rx="3" fill={ac} />
      <path d="M41.5 72 V67 a5.5 5.5 0 0 1 11 0 V72" stroke={ac} strokeWidth="3.5" {...lijn} />
      <rect x="66" y="72.5" width="92" height="7" rx="3.5" fill={ac} opacity=".3" />
    </>),
  },
  lekken: {
    label: 'Zwakke plekken', bg: '#FEF3C7', ac: '#B45309', beschrijving: 'Schild met een barst',
    teken: (_bg, ac) => (<>
      <path d={schild} fill="#fff" stroke={ac} strokeWidth="6" strokeLinejoin="round" />
      <path d="M104 22 L92 56 L108 72 L92 98 L104 132" stroke={ac} strokeWidth="5" {...lijn} />
      <path d="M108 72 L124 78" stroke={ac} strokeWidth="4" {...lijn} />
    </>),
  },
  kosten: {
    label: 'Kosten', bg: '#EDE9FE', ac: '#6D28D9', beschrijving: 'Bonnetje met een euroteken',
    teken: (_bg, ac) => (<>
      <path d="M62 20 H138 V126 L128 118 L119 126 L110 118 L100 126 L90 118 L81 126 L72 118 L62 126 Z" fill="#fff" stroke={ac} strokeWidth="5" strokeLinejoin="round" />
      <rect x="76" y="36" width="48" height="7" rx="3.5" fill={ac} opacity=".3" />
      <rect x="76" y="50" width="34" height="7" rx="3.5" fill={ac} opacity=".3" />
      <circle cx="100" cy="88" r="20" fill={ac} />
      <path d="M108 79 A11 11 0 1 0 108 97 M88 85 H102 M88 91 H102" stroke="#fff" strokeWidth="3.5" {...lijn} />
    </>),
  },
  wordpress: {
    label: 'WordPress', bg: '#E0F2FE', ac: '#0369A1', beschrijving: 'Puzzelstukjes, zoals plugins',
    teken: (_bg, ac) => (<>
      <path d="M50 30 H100 V47 A8 8 0 1 1 100 63 V80 H83 A8 8 0 1 1 67 80 H50 Z" fill={ac} stroke={ac} strokeWidth="5" strokeLinejoin="round" />
      <path d="M114 30 H164 V80 H114 V63 A8 8 0 0 1 114 47 Z" fill="#fff" stroke={ac} strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 94 H67 A8 8 0 0 0 83 94 H100 V142 H50 Z" fill="#fff" stroke={ac} strokeWidth="5" strokeLinejoin="round" />
    </>),
  },
  mail: {
    label: 'E-mail', bg: '#FCE7F3', ac: '#BE185D', beschrijving: 'Envelop met een stempel',
    teken: (_bg, ac) => (<>
      <rect x="34" y="42" width="124" height="82" rx="9" fill="#fff" stroke={ac} strokeWidth="5" />
      <path d="M36 50 L96 92 L156 50" stroke={ac} strokeWidth="5" {...lijn} />
      <rect x="132" y="22" width="38" height="44" rx="5" fill={ac} transform="rotate(8 151 44)" />
      <rect x="138" y="28" width="26" height="32" rx="3" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="4 3" transform="rotate(8 151 44)" />
      <path d="M143 45 L149 51 L159 39" stroke="#fff" strokeWidth="3.5" {...lijn} />
    </>),
  },
  instellingen: {
    label: 'Instellingen', bg: '#E2E8F0', ac: '#334155', beschrijving: 'Schuifknoppen',
    teken: (_bg, ac) => (<>
      {[[42, 124], [76, 72], [110, 144]].map(([y, x]) => (
        <g key={y}>
          <path d={`M40 ${y} H160`} stroke={ac} strokeWidth="8" opacity=".25" {...lijn} />
          <path d={`M40 ${y} H${x}`} stroke={ac} strokeWidth="8" {...lijn} />
          <circle cx={x} cy={y} r="13" fill="#fff" stroke={ac} strokeWidth="5" />
        </g>
      ))}
    </>),
  },
  domein: {
    label: 'Domein', bg: '#CCFBF1', ac: '#0F766E', beschrijving: 'Wegwijzer',
    teken: (_bg, ac) => (<>
      <ellipse cx="100" cy="138" rx="36" ry="6" fill={ac} opacity=".25" />
      <rect x="95" y="22" width="10" height="116" rx="4" fill={ac} />
      <path d="M105 34 H150 L166 50 L150 66 H105 Z" fill="#fff" stroke={ac} strokeWidth="5" strokeLinejoin="round" />
      <path d="M95 78 H52 L36 94 L52 110 H95 Z" fill="#fff" stroke={ac} strokeWidth="5" strokeLinejoin="round" />
      <rect x="114" y="46" width="30" height="7" rx="3.5" fill={ac} opacity=".35" />
      <rect x="56" y="90" width="30" height="7" rx="3.5" fill={ac} opacity=".35" />
    </>),
  },
} satisfies Record<string, Thema>;

export type ThemaNaam = keyof typeof THEMAS;

export function themaVan(t: string): Thema {
  return (THEMAS as Record<string, Thema>)[t] ?? THEMAS.testen;
}

/** De tekening van een thema. Standaard versiering (aria-hidden); met `uitleg` krijgt hij een beschrijving voor schermlezers. */
export function Illustratie({ thema, className, uitleg = false }: { thema: string; className?: string; uitleg?: boolean }) {
  const t = themaVan(thema);
  return (
    <svg viewBox="0 0 200 150" className={className} role={uitleg ? 'img' : undefined} aria-label={uitleg ? t.beschrijving : undefined} aria-hidden={uitleg ? undefined : true}>
      {t.teken(t.bg, t.ac)}
    </svg>
  );
}

let cache: Record<string, number> | null = null;

/** Leestijd in minuten: woorden gedeeld door 220, naar boven afgerond. Geteld uit de bron van lib/articles.tsx. */
export function leestijd(slug: string): number | null {
  if (!cache) {
    cache = {};
    try {
      const src = fs.readFileSync(path.join(process.cwd(), 'lib', 'articles.tsx'), 'utf8');
      for (const d of src.split(/\n\s*slug: '/).slice(1)) {
        const s = d.slice(0, d.indexOf("'"));
        const i = d.indexOf('inhoud:');
        if (i < 0) continue;
        const tekst = d.slice(i)
          .replace(/\s[\w-]+=(?:"[^"]*"|'[^']*'|\{[^{}]*\})/g, ' ')
          .replace(/<[^>]*>/g, ' ')
          .replace(/&[a-z]+;/g, ' ');
        const woorden = tekst.split(/\s+/).filter((w) => /[a-zA-Zàáäéëèïóöüú0-9]/.test(w) && !/[(){}=]/.test(w)).length;
        cache[s] = Math.max(1, Math.ceil(woorden / 220));
      }
    } catch { /* bron niet beschikbaar: geen leestijd tonen */ }
  }
  return cache[slug] ?? null;
}
