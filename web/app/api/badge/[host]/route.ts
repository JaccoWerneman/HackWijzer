import { badgeHost, badgeStand } from '@/lib/badge';
import { badgeSvg, type BadgeStand } from '@/lib/badge-beeld';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, ctx: { params: Promise<{ host: string }> }) {
  const host = badgeHost((await ctx.params).host);
  if (!host) return new Response('Onbekend webadres', { status: 404 });
  let stand: BadgeStand | null = null;
  let bewaar = 3600;
  try {
    stand = await badgeStand(host);
  } catch (e) {
    // Storing bij ons mag geen kapot plaatje op andermans site geven.
    console.error('badge:', (e as Error).message);
    bewaar = 60;
  }
  return new Response(badgeSvg(host, stand), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${bewaar}, s-maxage=${bewaar}`,
      'X-Robots-Tag': 'noindex',
    },
  });
}
