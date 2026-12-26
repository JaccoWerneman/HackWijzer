import type { Metadata } from 'next';
import { ScanForm } from '@/components/ScanForm';
import { getHerscan, MAX_SITES } from '@/lib/herscan';
import { afmeldAction, bevestigAction } from '../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Maandelijkse scan', robots: { index: false, follow: false }, referrer: 'no-referrer' };

// Een knop in plaats van meteen bevestigen: mailprogramma's openen links soms zelf vooraf.
export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ vol?: string }> }) {
  const { token } = await params;
  const h = await getHerscan(token);
  if (!h) {
    return (
      <div className="wrap narrow page">
        <h1>Deze link werkt niet meer</h1>
        <p>Misschien is hij ouder dan een week, of heb je je al afgemeld. Doe een nieuwe scan en meld je onder het rapport opnieuw aan.</p>
        <ScanForm />
      </div>
    );
  }
  if (h.status === 'actief') {
    return (
      <div className="wrap narrow page">
        <h1>Je maandelijkse scan staat aan</h1>
        <p>We scannen {h.hostnaam} elke maand opnieuw. Je cijfer is nu een {h.laatste_cijfer}. Verandert dat, dan krijg je een mail. Hoor je niets, dan is het gelijk gebleven of konden we je site niet bereiken.</p>
        <p className="form-note">Van gedachten veranderd? In elke mail staat een afmeldlink, en hier kan het ook.</p>
        <form action={afmeldAction}><input type="hidden" name="token" value={token} /><button className="btn btn-ghost">Zet weer uit</button></form>
      </div>
    );
  }
  const { vol } = await searchParams;
  return (
    <div className="wrap narrow page">
      <h1>Maandelijkse scan van {h.hostnaam}</h1>
      {vol ? <p role="alert">Je volgt al {MAX_SITES} websites, en meer kan niet met één e-mailadres. Meld eerst een andere website af met de link in een eerdere mail.</p>
        : <p>Klik op de knop om te bevestigen. Je krijgt alleen een mail als je cijfer verandert.</p>}
      <form action={bevestigAction}><input type="hidden" name="token" value={token} /><button className="btn btn-green">{vol ? 'Probeer opnieuw' : 'Zet de maandelijkse scan aan'}</button></form>
    </div>
  );
}
