import { agentOpdracht } from '@/lib/stappenplan';
import { laadWebsite } from '../laad';

export const dynamic = 'force-dynamic';

/** De opdracht voor een AI-agent als Markdown-bestand. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { website, rapport } = await laadWebsite((await params).id, new URL(req.url).searchParams.get('check') ?? undefined);
  if (!rapport) return new Response('Er is nog geen rapport.', { status: 404 });
  return new Response(agentOpdracht(website.hostnaam, rapport), {
    headers: { 'content-type': 'text/markdown; charset=utf-8', 'content-disposition': `attachment; filename="hackwijzer-${website.hostnaam}.md"`, 'cache-control': 'private, no-store' },
  });
}
