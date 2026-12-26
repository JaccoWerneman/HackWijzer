'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/** Meldt elke bekeken pagina bij /api/bezoek. Zet niets op het apparaat van de bezoeker. */
export function BezoekTeller() {
  const pad = usePathname();
  const vorige = useRef<string | null>(null);

  useEffect(() => {
    if (!pad || pad === vorige.current || /^\/(admin|account|inloggen\/|herscan\/)/.test(pad)) return;
    const eerste = vorige.current === null;
    vorige.current = pad;

    // Van de verwijzende pagina sturen we alleen de sitenaam mee, nooit het hele adres.
    let verwijzer = '';
    try { verwijzer = document.referrer ? new URL(document.referrer).hostname : ''; } catch { /* ongeldig */ }
    const binnenkomst = eerste && verwijzer.replace(/^www\./, '') !== location.hostname.replace(/^www\./, '');
    const q = new URLSearchParams(location.search);
    fetch('/api/bezoek', {
      method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        pad, binnenkomst,
        ...(binnenkomst ? { verwijzer, utmSource: q.get('utm_source'), utmCampaign: q.get('utm_campaign') } : {}),
      }),
    }).catch(() => {});
  }, [pad]);

  return null;
}
