import { telBezoek } from '@/lib/bezoek';
import { herkenBron, schoneCampagne, schoonPad } from '@/lib/bronnen';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const klaar = new Response(null, { status: 204 });
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return klaar;
  const b = await req.json().catch(() => null);
  const pad = schoonPad(b?.pad);
  if (!pad) return klaar;
  // Alleen bij binnenkomst is er een bron; doorklikken binnen de site heeft er geen.
  const bron = b.binnenkomst === true ? herkenBron(b.verwijzer, b.utmSource) : null;
  await telBezoek(req, {
    soort: 'pagina', pad, bron: bron?.bron, bronSoort: bron?.soort,
    campagne: bron ? schoneCampagne(b.utmCampaign) : null,
  });
  return klaar;
}
