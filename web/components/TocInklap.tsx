'use client';
import { useEffect } from 'react';

/** Maakt de inhoudsopgave (.toc) in een artikel inklapbaar; op de telefoon standaard dicht. De links blijven in de HTML staan. */
export function TocInklap() {
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('.article .toc').forEach((toc, i) => {
      if (toc.dataset.inklap) return;
      const kop = toc.querySelector(':scope > p');
      const lijst = toc.querySelector(':scope > ol, :scope > ul') as HTMLElement | null;
      if (!kop || !lijst) return;
      toc.dataset.inklap = '1';
      lijst.id ||= `toc-lijst-${i}`;
      const knop = document.createElement('button');
      knop.type = 'button';
      knop.className = 'toc-knop';
      knop.textContent = kop.textContent ?? 'In dit artikel';
      knop.setAttribute('aria-controls', lijst.id);
      const zet = (open: boolean) => { toc.classList.toggle('dicht', !open); knop.setAttribute('aria-expanded', String(open)); };
      zet(!window.matchMedia('(max-width: 720px)').matches);
      knop.addEventListener('click', () => zet(toc.classList.contains('dicht')));
      lijst.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a') && window.matchMedia('(max-width: 720px)').matches) zet(false); });
      kop.replaceChildren(knop);
    });
  }, []);
  return null;
}
