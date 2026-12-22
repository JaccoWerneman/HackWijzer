'use client';
import Link from 'next/link';
import { useState } from 'react';
import { BADGE_CIJFERS, BADGE_MAAT, badgeCode, badgeSvg } from '@/lib/badge-beeld';

/** Onder een rapport: badge met code bij een A of B, anders een korte aanmoediging. */
export function BadgeBlok({ hostnaam, cijfer, op }: { hostnaam: string; cijfer: string; op: string }) {
  const [klaar, setKlaar] = useState(false);
  if (!BADGE_CIJFERS.includes(cijfer)) {
    return <p className="form-note no-print">Vanaf een B kun je een <Link href="/badge">gratis badge</Link> met je cijfer op je website zetten.</p>;
  }
  const code = badgeCode(hostnaam);
  const beeld = `data:image/svg+xml,${encodeURIComponent(badgeSvg(hostnaam, { cijfer, op: new Date(op) }))}`;
  return (
    <section className="badge-blok no-print">
      <h2>Zet je {cijfer} op je website</h2>
      <p>Laat bezoekers zien dat je aan je beveiliging werkt. Plak deze code op je site, bijvoorbeeld onderaan de pagina. De badge werkt zichzelf bij na elke nieuwe scan.</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={beeld} alt={`Voorbeeld van je badge met cijfer ${cijfer}`} width={BADGE_MAAT.breedte} height={BADGE_MAAT.hoogte} />
      <label htmlFor="badge-code"><strong>Code voor je website</strong></label>
      <textarea id="badge-code" readOnly rows={5} value={code} spellCheck={false} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn btn-green" onClick={() => { navigator.clipboard?.writeText(code).then(() => setKlaar(true)).catch(() => {}); }}>
        {klaar ? 'Code gekopieerd' : 'Kopieer code'}
      </button>
      <p className="form-note">Alleen je webadres, cijfer en scandatum worden zichtbaar. Je rapport blijft privé. Na 90 dagen verdwijnt het cijfer, tot je opnieuw scant. <Link href="/badge">Hoe werkt de badge?</Link></p>
    </section>
  );
}
