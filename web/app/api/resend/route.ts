import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { stopBijWeigering } from '@/lib/herscan';
import { noteerMailfout } from '@/lib/mail';

export const dynamic = 'force-dynamic';

const REDEN: Record<string, string> = {
  'email.bounced': 'geweigerd door de mailserver van de ontvanger',
  'email.suppressed': 'Resend stuurt hier niets meer heen, omdat een eerdere mail werd geweigerd',
  'email.complained': 'de ontvanger zette onze mail bij spam',
  'email.failed': 'Resend kon de mail niet versturen',
};

/** Resend ondertekent met HMAC-SHA256 over "id.tijd.inhoud". */
function echt(req: NextRequest, body: string, geheim: string) {
  const id = req.headers.get('svix-id'), ts = req.headers.get('svix-timestamp'), sig = req.headers.get('svix-signature');
  if (!id || !ts || !sig || !(Math.abs(Date.now() / 1000 - Number(ts)) < 300)) return false;
  const goed = createHmac('sha256', Buffer.from(geheim.replace(/^whsec_/, ''), 'base64')).update(`${id}.${ts}.${body}`).digest();
  return sig.split(' ').some((s) => {
    const x = Buffer.from(s.replace(/^v1,/, ''), 'base64');
    return x.length === goed.length && timingSafeEqual(x, goed);
  });
}

// Resend meldt hier mails die niet aankwamen. Staat uit zolang RESEND_WEBHOOK_SECRET leeg is.
export async function POST(req: NextRequest) {
  const geheim = process.env.RESEND_WEBHOOK_SECRET;
  if (!geheim) return NextResponse.json({ error: 'Staat uit' }, { status: 404 });
  const body = await req.text();
  if (!echt(req, body, geheim)) return NextResponse.json({ error: 'Ongeldige handtekening' }, { status: 401 });
  const m = JSON.parse(body) as { type: string; data?: { from?: string; to?: string[] } };
  // Het Resend-account kan ook mail van andere sites versturen.
  if (REDEN[m.type] && /@hackwijzer\.nl>?$/i.test(m.data?.from ?? '')) {
    for (const aan of m.data?.to ?? []) {
      if (m.type !== 'email.failed' && (await stopBijWeigering(aan))) continue;
      await noteerMailfout(m.type === 'email.failed' ? 'versturen' : 'bezorging', aan, REDEN[m.type], `${req.headers.get('svix-id')}:${aan}`);
    }
  }
  return NextResponse.json({ ok: true });
}
