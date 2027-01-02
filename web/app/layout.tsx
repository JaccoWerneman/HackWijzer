import type { Metadata } from 'next';
import Link from 'next/link';
import { Source_Sans_3, Source_Serif_4 } from 'next/font/google';
import { AccountKnop } from '@/components/AccountKnop';
import { BezoekTeller } from '@/components/BezoekTeller';
import { Logo } from '@/components/Logo';
import { SITE } from '@/lib/site';
import { verkoopAan } from '@/lib/aanbod';
import { ARTICLES } from '@/lib/articles';
import './globals.css';

const sans = Source_Sans_3({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--font-outfit', weight: ['500', '600', '700'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Is mijn website veilig? Gratis website check | Hackwijzer', template: '%s | Hackwijzer' },
  description: SITE.omschrijving,
  openGraph: { siteName: 'Hackwijzer', locale: 'nl_NL', type: 'website' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <a href="#inhoud" className="skip">Naar de inhoud</a>
        <header className="site-head">
          <div className="wrap">
            <Link href="/" className="logo" aria-label="Hackwijzer, naar de startpagina"><Logo /></Link>
            <nav className={`nav${verkoopAan() ? '' : ' geen-verkoop'}`} aria-label="Hoofdmenu">
              <Link href="/">Gratis scan</Link>
              <Link href="/bewaking" className="nav-bw">Bewaking</Link>
              <Link href="/artikelen" className="hide-xs">Artikelen</Link>
              <Link href="/over" className="hide-sm">Over</Link>
              <Link href="/contact" className="hide-sm">Contact</Link>
              <AccountKnop />
            </nav>
          </div>
        </header>
        <main id="inhoud">{children}</main>
        <footer className="site-foot">
          <div className="wrap">
            <div className="foot-grid">
              <div>
                <div className="logo-word" style={{ color: '#fff' }}>Hackwijzer</div>
                <p>{SITE.slogan} Een gratis veiligheidscheck voor je website, in helder Nederlands.</p>
              </div>
              <div>
                <p className="foot-title">Lezen</p>
                <ul>
                  {ARTICLES.slice(0, 5).map((a) => <li key={a.slug}><Link href={`/artikelen/${a.slug}`}>{a.kort}</Link></li>)}
                  <li><Link href="/artikelen">Alle artikelen</Link></li>
                </ul>
              </div>
              <div>
                <p className="foot-title">Hackwijzer</p>
                <ul>
                  <li><Link href="/bewaking">Bewaking</Link></li>
                  <li><Link href="/over">Over Hackwijzer</Link></li>
                  <li><Link href="/scanner">Hoe we scannen</Link></li>
                  <li><Link href="/voorbeeld">Voorbeeldrapport</Link></li>
                  <li><Link href="/voor-webbouwers">Voor webbouwers</Link></li>
                  <li><Link href="/badge">Badge voor je website</Link></li>
                  <li><Link href="/veelgestelde-vragen">Veelgestelde vragen</Link></li>
                  <li><Link href="/is-deze-website-te-vertrouwen">Is een website te vertrouwen?</Link></li>
                  <li><Link href="/contact">Contact</Link></li>
                  <li><Link href="/account" prefetch={false}>Mijn account</Link></li>
                  {verkoopAan() && <li><Link href="/herroepen">Aankoop ongedaan maken</Link></li>}
                  <li><Link href="/privacy">Privacyverklaring</Link></li>
                  <li><Link href="/voorwaarden">Voorwaarden en disclaimer</Link></li>
                </ul>
              </div>
            </div>
            <div className="foot-small">
              © {new Date().getFullYear()} Hackwijzer. Een scan is een momentopname en geen garantie dat je website veilig is.
            </div>
          </div>
        </footer>
        <BezoekTeller />
      </body>
    </html>
  );
}
