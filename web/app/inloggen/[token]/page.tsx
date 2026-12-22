import type { Metadata } from 'next';
import { gebruikLinkAction } from '../actions';
import '../../account/account.css';

export const metadata: Metadata = { title: 'Inloggen', robots: { index: false, follow: false }, referrer: 'no-referrer' };

// Een knop in plaats van meteen inloggen: mailprogramma's openen links soms zelf vooraf, en dan zou de link al op zijn.
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="wrap kl-smal page">
      <h1>Welkom terug</h1>
      <p>Klik op de knop om in te loggen op dit apparaat. Je blijft 30 dagen ingelogd.</p>
      <form action={gebruikLinkAction}><input type="hidden" name="token" value={token} /><button className="btn btn-green">Inloggen</button></form>
    </div>
  );
}
