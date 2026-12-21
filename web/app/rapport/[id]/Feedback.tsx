'use client';
import { useState } from 'react';

/** "Was dit rapport duidelijk?" onder elk rapport. Antwoorden komen in audit_log (actie feedback.ja / feedback.nee). */
export function Feedback({ scanId, cijfer }: { scanId: string; cijfer: string }) {
  const [keuze, setKeuze] = useState<'ja' | 'nee' | null>(null);
  const [tekst, setTekst] = useState('');
  const [klaar, setKlaar] = useState(false);

  const stuur = (antwoord: 'ja' | 'nee', opmerking = '') =>
    fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ scanId, cijfer, antwoord, opmerking }) }).catch(() => {});

  if (klaar) return <div className="feedback no-print"><p><strong>Bedankt!</strong> Hiermee maken we de uitleg beter.</p></div>;

  return (
    <div className="feedback no-print">
      <p><strong>Was dit rapport duidelijk?</strong></p>
      {keuze === null ? (
        <div className="feedback-knoppen">
          <button type="button" className="btn btn-ghost" onClick={() => { setKeuze('ja'); stuur('ja'); setKlaar(true); }}>Ja</button>
          <button type="button" className="btn btn-ghost" onClick={() => { setKeuze('nee'); stuur('nee'); }}>Kan beter</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (tekst.trim()) stuur('nee', tekst); setKlaar(true); }}>
          <label htmlFor="fb-tekst">Wat was er onduidelijk? (mag je overslaan)</label>
          <textarea id="fb-tekst" rows={3} maxLength={500} value={tekst} onChange={(e) => setTekst(e.target.value)} placeholder="Bijvoorbeeld: ik snap niet wat een header is" />
          <p className="form-note">Zet hier geen persoonlijke gegevens in, zoals je naam of e-mailadres.</p>
          <button className="btn btn-green" type="submit">Verstuur</button>
        </form>
      )}
    </div>
  );
}
