'use client';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { BADGE_CIJFERS, BADGE_MAAT, badgeBericht, badgeCode, badgeSvg } from '@/lib/badge-beeld';

// WordPress en Wix nagelezen in hun hulppagina's op 29 december 2026, Shopify niet. Menu's hebben per thema of editor soms een andere naam, vandaar de Engelse naam erbij.
const UITLEG: { id: string; naam: string; stappen: ReactNode[]; tip?: ReactNode }[] = [
  {
    id: 'wordpress', naam: 'WordPress',
    stappen: [
      <>Log in en ga naar <strong>Weergave</strong>. Kies <strong>Editor</strong> en klik op je voettekst. Zie je geen Editor? Kies dan <strong>Widgets</strong> en open het vak van je voettekst.</>,
      <>Klik op de plus en kies het blok <strong>Aangepaste HTML</strong> (Custom HTML).</>,
      <>Plak de code in het blok en sla op.</>,
    ],
    tip: 'Gebruik je een paginabouwer zoals Elementor of Divi? Pas je voettekst dan daar aan en zoek naar een onderdeel voor HTML of code.',
  },
  {
    id: 'shopify', naam: 'Shopify',
    stappen: [
      <>Ga naar <strong>Webshop</strong> (Online Store), <strong>Thema&apos;s</strong> en klik bij je thema op <strong>Aanpassen</strong> (Customize).</>,
      <>Klik links bij de voettekst op <strong>Sectie toevoegen</strong> en kies <strong>Custom Liquid</strong>. Kan dat daar niet? Voeg de sectie dan onderaan je pagina toe.</>,
      <>Plak de code in het vak en klik op <strong>Opslaan</strong>.</>,
    ],
  },
  {
    id: 'wix', naam: 'Wix',
    stappen: [
      <>Open je site in de editor, klik op <strong>Toevoegen</strong> (Add) en zoek naar <strong>Code insluiten</strong> (Embed Code). Kies daar HTML insluiten (Embed HTML).</>,
      <>Sleep het vak naar je voettekst en maak het groot genoeg voor de hele badge.</>,
      <>Klik op het vak, plak de code en publiceer je site.</>,
    ],
  },
  {
    id: 'anders', naam: 'Iets anders',
    stappen: [
      <>Open de voettekst van je site in je websitebouwer.</>,
      <>Voeg een onderdeel toe dat <strong>HTML</strong>, <strong>Code</strong> of <strong>Code insluiten</strong> heet.</>,
      <>Plak de code erin en sla op.</>,
    ],
    tip: 'Kun je zo’n onderdeel niet vinden? Stuur de code dan naar je webbouwer met de knop hieronder.',
  },
];

/** Onder een rapport: badge om te plaatsen bij een A of B, anders een korte aanmoediging. */
export function BadgeBlok({ hostnaam, cijfer, op, cms }: { hostnaam: string; cijfer: string; op: string; cms?: string | null }) {
  const [stand, setStand] = useState<'' | 'code' | 'bericht' | 'fout-code' | 'fout-bericht'>('');
  const [gemaild, setGemaild] = useState(false);
  // Herkende de scan het platform, dan staat de goede uitleg al open.
  const [keuze, setKeuze] = useState(() => UITLEG.find((u) => u.id === cms)?.id ?? '');
  if (!BADGE_CIJFERS.includes(cijfer)) {
    return <p className="form-note no-print">Vanaf een B kun je een <Link href="/badge">gratis badge</Link> met je cijfer op je website zetten.</p>;
  }
  const code = badgeCode(hostnaam);
  const bericht = badgeBericht(hostnaam, cijfer);
  const mail = `mailto:?subject=${encodeURIComponent(`Badge voor ${hostnaam}`)}&body=${encodeURIComponent(bericht)}`;
  const beeld = `data:image/svg+xml,${encodeURIComponent(badgeSvg(hostnaam, { cijfer, op: new Date(op) }))}`;
  const uitleg = UITLEG.find((u) => u.id === keuze);
  const kopieer = (tekst: string, wat: 'code' | 'bericht') => {
    (navigator.clipboard ? navigator.clipboard.writeText(tekst) : Promise.reject()).then(() => setStand(wat), () => setStand(`fout-${wat}`));
  };
  // Alleen als kopiëren niet mag of kan, laten we de tekst zelf zien.
  const zelf = (tekst: string) => (
    <>
      <label htmlFor="badge-tekst">Kopiëren lukte niet. Selecteer de tekst en kopieer hem zelf.</label>
      <textarea id="badge-tekst" readOnly rows={6} value={tekst} spellCheck={false} onFocus={(e) => e.currentTarget.select()} />
    </>
  );
  return (
    <section className="badge-blok no-print">
      <h2>Zet je {cijfer} op je website</h2>
      <p>Laat bezoekers zien dat je aan je beveiliging werkt. De badge werkt zichzelf bij na elke nieuwe scan.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={beeld} alt={`Voorbeeld van je badge met cijfer ${cijfer}`} width={BADGE_MAAT.breedte} height={BADGE_MAAT.hoogte} />
      <button type="button" className="btn btn-green" onClick={() => kopieer(code, 'code')}>
        {stand === 'code' ? 'Code gekopieerd' : 'Kopieer code'}
      </button>
      <div aria-live="polite">{stand === 'fout-code' && zelf(code)}</div>

      <h3 id="badge-waar">Waar plak je de code?</h3>
      <div className="badge-keuze" role="group" aria-labelledby="badge-waar">
        {UITLEG.map((u) => (
          <button key={u.id} type="button" aria-pressed={u.id === keuze} onClick={() => setKeuze(u.id === keuze ? '' : u.id)}>{u.naam}</button>
        ))}
      </div>
      <div aria-live="polite">
        {uitleg && (
          <>
            <ol>{uitleg.stappen.map((s, i) => <li key={i}>{s}</li>)}</ol>
            {uitleg.tip && <p className="form-note">{uitleg.tip}</p>}
          </>
        )}
      </div>

      <h3>Doet iemand anders je website?</h3>
      <a className="btn btn-ghost" href={mail} onClick={() => setGemaild(true)}>Stuur naar mijn webbouwer</a>
      <div aria-live="polite">
        {gemaild && (
          <p className="form-note">Opent er geen mail? <button type="button" className="badge-link" onClick={() => kopieer(bericht, 'bericht')}>{stand === 'bericht' ? 'Bericht gekopieerd' : 'Kopieer het bericht'}</button> en stuur het zelf.</p>
        )}
        {stand === 'fout-bericht' && zelf(bericht)}
      </div>

      <p className="form-note badge-klein">Alleen je webadres, cijfer en scandatum worden zichtbaar. Je rapport blijft privé. Na 90 dagen verdwijnt het cijfer, tot je opnieuw scant. <Link href="/badge">Hoe werkt de badge?</Link></p>
    </section>
  );
}
