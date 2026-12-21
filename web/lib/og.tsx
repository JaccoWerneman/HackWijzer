import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

/** Deelplaatje: donkerblauw, schild met kompasnaald en een titel. */
export function ogImage(titel: string, onder = 'Gratis website-veiligheidscheck van A tot F') {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0F172A', padding: '64px 72px', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 32 32">
            <path d="M16 3.2 26.5 7v8.3c0 6.6-4.3 11.4-10.5 13.5C9.8 26.7 5.5 21.9 5.5 15.3V7Z" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M21.2 10.3 17.6 17.4 10.8 21.7 14.4 14.6Z" fill="#10B981" />
            <circle cx="16" cy="16" r="1.35" fill="#0F172A" />
          </svg>
          <div style={{ fontSize: 44, fontWeight: 700 }}>Hackwijzer</div>
        </div>
        <div style={{ display: 'flex', fontSize: titel.length > 60 ? 56 : 68, fontWeight: 700, lineHeight: 1.12, maxWidth: 1000 }}>{titel}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 30, color: '#CBD5E1' }}>{onder}</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[['A', '#059669'], ['B', '#65A30D'], ['C', '#CA8A04'], ['D', '#EA580C'], ['E', '#DC2626'], ['F', '#7F1D1D']].map(([g, c]) => (
              <div key={g} style={{ width: 52, height: 52, borderRadius: 12, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 700 }}>{g}</div>
            ))}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
