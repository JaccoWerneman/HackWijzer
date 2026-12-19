import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Vraag, idee of bezwaar tegen een scan? Neem contact op met Hackwijzer.',
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return (
    <div className="wrap narrow page">
      <h1>Contact</h1>
      <h2>Heb je een vraag of opmerking?</h2>
      <p>Kom je iets geks tegen in je rapport, heb je een idee om Hackwijzer beter te maken, of wil je gewoon iets vragen? Stuur ons gerust een bericht. We lezen alles zelf en reageren zo snel mogelijk.</p>
      <h2>Zo bereik je ons</h2>
      <ul>
        <li><strong>E-mail:</strong> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
        <li><strong>Reactietijd:</strong> meestal binnen 2 werkdagen</li>
      </ul>
      <h2>Op de hoogte blijven van de betaalde check?</h2>
      <p>We werken aan een diepere check en een maandelijkse controle voor ondernemers en webbouwers. Stuur een mailtje met &quot;Houd me op de hoogte&quot;, dan laten we het je als eerste weten.</p>
      <h2>Vragen over een gescande website?</h2>
      <p>Staat jouw website in een resultaat of heb je bezwaar tegen een scan van je domein? Mail ons dan vanaf een e-mailadres op dat domein (of vermeld duidelijk om welke website het gaat), dan kijken we er direct naar. Op verzoek zetten we je domein op een lijst die we nooit meer scannen.</p>
      <h2>Gegevens</h2>
      <ul>
        <li><strong>Naam:</strong> Hackwijzer, een initiatief van {SITE.eigenaar}</li>
        {SITE.kvk && <li><strong>KvK-nummer:</strong> {SITE.kvk}</li>}
      </ul>
    </div>
  );
}
