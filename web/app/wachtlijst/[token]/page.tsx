import type { Metadata } from 'next';
import Link from 'next/link';
import { DIENST, getAanmelding } from '@/lib/wachtlijst';
import { afmeldAction, bevestigAction } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Wachtlijst', robots: { index: false, follow: false }, referrer: 'no-referrer' };

// Een knop in plaats van meteen bevestigen: mailprogramma's openen links soms zelf vooraf.
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (token === 'afgemeld') {
    return (
      <div className="wrap narrow page">
        <h1>Je bent afgemeld</h1>
        <p>Je aanmelding is gewist. Je krijgt hierover geen mail meer van ons.</p>
        <p>Je kunt je site altijd zelf <Link href="/#scan">gratis scannen</Link>.</p>
      </div>
    );
  }
  const w = await getAanmelding(token);
  if (!w) {
    return (
      <div className="wrap narrow page">
        <h1>Deze link werkt niet meer</h1>
        <p>Misschien is hij ouder dan een week, of heb je je al afgemeld. Je kunt je onder een <Link href="/#scan">gratis scan</Link> opnieuw aanmelden.</p>
      </div>
    );
  }
  const waarvoor = `${DIENST[w.interesse] ?? DIENST.eenmalig}${w.hostnaam ? ` voor ${w.hostnaam}` : ''}`;
  return (
    <div className="wrap narrow page">
      <h1>{w.bevestigd ? 'Je staat op de lijst' : 'Nog één klik'}</h1>
      <p>{w.bevestigd ? `We mailen je zodra ${waarvoor} start. Verder hoor je niets van ons.` : `Klik op de knop, dan mailen we je zodra ${waarvoor} start.`}</p>
      {!w.bevestigd && <form action={bevestigAction}><input type="hidden" name="token" value={token} /><button className="btn btn-green">Zet me op de lijst</button></form>}
      <p className="form-note">{w.bevestigd ? 'Van gedachten veranderd?' : 'Was jij dit niet?'}</p>
      <form action={afmeldAction}><input type="hidden" name="token" value={token} /><button className="btn btn-ghost">Wis mijn adres</button></form>
    </div>
  );
}
