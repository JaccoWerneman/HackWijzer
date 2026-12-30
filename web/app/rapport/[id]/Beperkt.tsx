'use client';
import Link from 'next/link';
import { ScanForm } from '@/components/ScanForm';
import { Bevindingen, type Scan } from './Report';

// Het rapport van een site die onze scanner niet binnenlaat: alleen wat zonder de pagina te zien is, en geen cijfer.
export function Beperkt({ scan }: { scan: Scan }) {
  const { findings, meta } = scan.resultaat!;
  const punten = findings.filter((f) => !f.ok && f.ernst !== 'info').length;
  const wat = [findings.some((f) => f.groep === 'certificaat') && 'het slotje', findings.some((f) => f.groep === 'mail') && 'de instellingen voor e-mail en domein'].filter(Boolean).join(' en ');
  const op = new Date(meta.gescand_op).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
  return (
    <div className="wrap narrow">
      <div className="report-head">
        <div className="big-grade g-geen" aria-label="Geen cijfer">?</div>
        <div>
          <h1>{scan.hostnaam}</h1>
          <p><strong>Beperkt rapport, zonder cijfer</strong></p>
          <p className="form-note" style={{ marginTop: 4 }}>Gescand op {op}</p>
        </div>
      </div>

      <div className="notice warn"><p>{meta.beperkt!.split(' Is het jouw site?')[0]}</p></div>

      {findings.length > 0 && (
        <>
          <h2>Dit konden we wel controleren</h2>
          <p>{wat ? `Van buitenaf zagen we nog wel ${wat}. ` : ''}{punten === 0 ? 'Daarin vonden we geen belangrijke punten.' : `Daarin ${punten === 1 ? 'vonden we 1 punt' : `vonden we ${punten} punten`} om aan te pakken.`}</p>
          <Bevindingen findings={findings} />
        </>
      )}

      <h2>Dit konden we niet zien</h2>
      <ul>
        <li>De beveiligingsinstellingen van de server en de cookies</li>
        <li>Verouderde software, zoals een oude versie van WordPress</li>
        <li>Onveilig geladen onderdelen op de pagina</li>
        <li>Of het adres met en zonder www goed werkt</li>
      </ul>
      <p>Hier kunnen dus nog problemen zitten die niet in dit rapport staan.</p>

      <h2>Is dit jouw website?</h2>
      <p>Vraag je hostingpartij of webbouwer om <strong>HackWijzer-scanner</strong> door te laten. Op <Link href="/scanner">Hoe we scannen</Link> staat hoe ze ons herkennen. Doe daarna een nieuwe scan, dan krijg je het volledige gratis rapport met een cijfer. Voor dezelfde website kan dat één keer per uur.</p>

      <div className="notice warn">
        <p><strong>Geen garantie.</strong> Dit rapport laat maar een deel zien, op één moment. Zie de <Link href="/voorwaarden">voorwaarden en disclaimer</Link>.</p>
      </div>

      <div className="no-print">
        <h2>Nog een website controleren?</h2>
        <ScanForm label="Controleer" />
      </div>
    </div>
  );
}
