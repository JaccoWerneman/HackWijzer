import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { PRIJS } from '@/components/Vergelijking';
import { ContactForm } from './ContactForm';
import '../account/account.css';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Vraag, idee of bezwaar tegen een scan? Neem contact op met Hackwijzer.',
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Contact</h1>
      <p>Kom je iets geks tegen in je rapport, heb je een idee of wil je gewoon iets vragen? Stuur ons een bericht. We lezen alles zelf en antwoorden meestal binnen 2 werkdagen.</p>
      <p>Misschien staat je antwoord al bij de <Link href="/veelgestelde-vragen">veelgestelde vragen</Link>.</p>
      <ContactForm />
      <p className="form-note">Liever zelf mailen? Dat kan via <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. We gebruiken je gegevens alleen om je te antwoorden. Lees meer in de <Link href="/privacy">privacyverklaring</Link>.</p>
      <h2>Op de hoogte blijven van de betaalde diensten?</h2>
      <p>Naast de gratis scan komen er twee betaalde diensten: de volledige check ({PRIJS.volledig} eenmalig) en bewaking ({PRIJS.bewaking}). Ze zijn er nog niet. Je kunt je alvast aanmelden onder je rapport na een <Link href="/">gratis scan</Link>, of kies hierboven &quot;De betaalde diensten&quot;. Dan laten we het je als eerste weten.</p>
      <h2>Vragen over een gescande website?</h2>
      <p>Staat jouw website in een resultaat of heb je bezwaar tegen een scan van je domein? Kies dan hierboven &quot;Mijn website niet meer scannen&quot; en vul een e-mailadres op dat domein in, dan kijken we er direct naar. Op verzoek zetten we je domein op een lijst die we nooit meer scannen.</p>
      <h2>Gegevens</h2>
      <ul>
        <li><strong>Naam:</strong> Hackwijzer, een initiatief van {SITE.eigenaar}</li>
        <li><strong>E-mail:</strong> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
        {SITE.kvk && <li><strong>KvK-nummer:</strong> {SITE.kvk}</li>}
      </ul>
    </div>
  );
}
