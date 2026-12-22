import Link from 'next/link';
import { winst } from '@/lib/cijfer';
import { agentOpdracht, berichtVoor, maakPlan, opVolgorde, type Bevinding, type Onderdeel, type VolledigRapport, type Wie } from '@/lib/stappenplan';
import { Gedaan, Kopieer, Printen } from '../../forms';

const ERNST: Record<string, string> = { kritiek: 'Vandaag doen', hoog: 'Belangrijk', middel: 'Aanpakken', laag: 'Klein punt', info: 'Tip' };
const WIE: Record<Wie, string> = { zelf: 'Kun je zelf', hosting: 'Voor je hostingpartij', webbouwer: 'Voor je webbouwer', platform: 'Regelt je platform' };
const BETEKENIS: Record<string, string> = { A: 'Goed op orde', B: 'Kleine verbeterpunten', C: 'Een paar dingen om aan te pakken', D: 'Duidelijke zwakke plekken', E: 'Serieuze problemen', F: 'Direct actie nodig' };

function Lekken({ f }: { f: Bevinding }) {
  if (!Array.isArray(f.data) || !(f.data as Onderdeel[]).some((o) => o.lekken?.length)) return null;
  return (
    <ul className="kl-lekken">
      {(f.data as Onderdeel[]).map((o) => (
        <li key={o.slug}><strong>{o.naam || o.slug} {o.versie}</strong>
          <ul>{o.lekken?.map((l, i) => <li key={i}><span lang="en">{l.titel}</span>{l.cve ? ` (${l.cve})` : ''}. {l.onopgelost ? 'Nog geen oplossing.' : l.opgelost_in ? `Opgelost in versie ${l.opgelost_in}.` : 'Opgelost in een latere versie.'}</li>)}</ul></li>
      ))}
    </ul>
  );
}

function Punt({ f, host, r, websiteId, gedaan }: { f: Bevinding; host: string; r: VolledigRapport; websiteId: string; gedaan: boolean }) {
  const plan = maakPlan(f, host, r.meta.platform);
  const w = winst(r.findings, f);
  return (
    <details className="finding" open={f.ernst === 'kritiek'}>
      <summary>
        <span className={`ico ico-${f.ernst}`} aria-hidden="true">{f.ernst === 'info' ? 'i' : '!'}</span>
        <span className="ttl">{f.titel}<span className="kl-wie">{f.regelt ? `Regelt ${f.regelt}` : WIE[plan.wie]} · {plan.tijd}</span></span>
        {!f.regelt && w.punten > 0 && <span className="winst">+{w.punten} {w.punten === 1 ? 'punt' : 'punten'}{w.naar !== w.van ? ` → ${w.naar}` : ''}</span>}
        {!f.regelt && <span className="tag">{ERNST[f.ernst]}</span>}
      </summary>
      <div className="body">
        <p>{f.uitleg}</p>
        {f.detail && <div className="detail">{f.detail}</div>}
        <Lekken f={f} />
        <h4>{f.regelt ? 'Wat kun je doen?' : 'Zo los je het op'}</h4>
        {plan.vooraf && <p className="kl-vooraf">{plan.vooraf}</p>}
        {f.regelt ? <p>{plan.stappen[0]}</p> : <ol className="kl-stappen">{plan.stappen.map((s, i) => <li key={i}>{s}</li>)}</ol>}
        {!f.regelt && <h4>Is het gelukt?</h4>}
        <p>{plan.controle}</p>
        {!f.regelt && (
          <div className="kl-punt-voet no-print">
            <Gedaan websiteId={websiteId} sleutel={f.sleutel} start={gedaan} />
            {f.sleutel !== 'lijkend.actief' && <Kopieer tekst={agentOpdracht(host, r, f.sleutel)} label="Kopieer voor AI-agent" className="kl-link" />}
          </div>
        )}
      </div>
    </details>
  );
}

export function Rapport({ websiteId, host, r, checkId, gedaan }: { websiteId: string; host: string; r: VolledigRapport; checkId: string; gedaan: string[] }) {
  const alles = opVolgorde(r.findings);
  const open = alles.filter((f) => !f.regelt);
  const vast = alles.filter((f) => f.regelt);
  const goed = r.findings.filter((f) => f.ok);
  const w = r.wijzigingen;
  const webbouwer = berichtVoor('webbouwer', host, r);
  const hosting = berichtVoor('hosting', host, r);
  const op = new Date(r.meta.gescand_op).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
  const erbij = w ? [
    w.scripts_erbij.length > 0 && `Je site laadt nu ook scripts van: ${w.scripts_erbij.join(', ')}. Heb jij of je webbouwer dat niet zelf toegevoegd, zoek dan uit waar het vandaan komt.`,
    w.plugins_erbij.length > 0 && `Nieuw onderdeel gezien: ${w.plugins_erbij.join(', ')}.`,
    w.subdomeinen_erbij.length > 0 && `Nieuw subdomein: ${w.subdomeinen_erbij.join(', ')}.`,
    w.dns_gewijzigd && 'De nameservers van je domein zijn gewijzigd. Klopt dat niet, neem dan direct contact op met de partij waar je domeinnaam staat.',
    w.mail_gewijzigd && 'De mailserver van je domein is gewijzigd. Klopt dat niet, neem dan direct contact op met de partij waar je domeinnaam staat.',
  ].filter((x): x is string => Boolean(x)) : [];

  return (
    <>
      <div className="report-head">
        <div className={`big-grade g-${r.cijfer}`} aria-label={`Cijfer ${r.cijfer}`}>{r.cijfer}</div>
        <div><p className="kl-betekenis"><strong>{BETEKENIS[r.cijfer]}</strong></p><p>{r.punten} van de 100 punten</p><p className="form-note">Volledige check van {op}</p></div>
      </div>

      {w && (
        <section className="kl-verschil">
          <h2>Sinds de vorige check</h2>
          <p>{w.cijfer_was === r.cijfer && w.punten_was === r.punten ? 'Je cijfer is gelijk gebleven.' : `Je ging van een ${w.cijfer_was} (${w.punten_was} punten) naar een ${r.cijfer} (${r.punten} punten).`}</p>
          {w.opgelost.length > 0 && <><h3>Opgelost en gecontroleerd</h3><ul className="kl-ok">{w.opgelost.map((x) => <li key={x.sleutel}>{x.titel}</li>)}</ul></>}
          {w.nieuw.length > 0 && <><h3>Nieuw</h3><ul>{w.nieuw.map((x) => <li key={x.sleutel}>{x.titel}</li>)}</ul></>}
          {erbij.length > 0 && <><h3>Gewijzigd</h3><ul>{erbij.map((x) => <li key={x}>{x}</li>)}</ul></>}
          {!w.opgelost.length && !w.nieuw.length && !erbij.length && <p>We zagen geen andere veranderingen.</p>}
        </section>
      )}

      {open.length > 0 && (
        <>
          <section className="kl-uitbesteden no-print">
            <h2>Hoe wil je het oplossen?</h2>
            <div className="kl-drie">
              <div><h3>Zelf</h3><p>Volg hieronder de stappen, van boven naar beneden. Bij elk punt staat hoe lang het ongeveer duurt.</p></div>
              <div><h3>Laten doen</h3><p>Stuur een kant-en-klaar bericht.</p>
                {webbouwer && <Kopieer tekst={webbouwer} label="Bericht voor webbouwer" />}
                {hosting && <Kopieer tekst={hosting} label="Bericht voor hosting" />}</div>
              <div><h3>Met een AI-agent</h3><p>Geef deze opdracht aan een agent die bij je site kan, zoals Claude Code. Er staat in wanneer hij moet stoppen en jou iets moet vragen.</p>
                <Kopieer tekst={agentOpdracht(host, r)} label="Kopieer opdracht" />
                <a className="btn btn-ghost" href={`/account/website/${websiteId}/opdracht?check=${checkId}`}>Download als bestand</a></div>
            </div>
          </section>
          <h2>Je stappenplan</h2>
          {open.map((f) => <Punt key={f.sleutel} f={f} host={host} r={r} websiteId={websiteId} gedaan={gedaan.includes(f.sleutel)} />)}
        </>
      )}
      {open.length === 0 && <div className="notice"><p><strong>Netjes.</strong> We vonden geen punten {vast.length ? 'die je zelf kunt oplossen' : 'om op te lossen'}.</p></div>}

      {vast.length > 0 && (
        <>
          <h2>Dit regelt {vast[0].regelt}</h2>
          <p>Hier kunnen jij en je webbouwer meestal niet bij. Deze punten tellen wel mee voor je cijfer, want we meten wat een bezoeker krijgt.</p>
          {vast.map((f) => <Punt key={f.sleutel} f={f} host={host} r={r} websiteId={websiteId} gedaan={false} />)}
        </>
      )}

      {(r.meta.niet_gecontroleerd?.length ?? 0) > 0 && (
        <div className="notice warn"><p><strong>Dit konden we niet controleren</strong></p><ul>{r.meta.niet_gecontroleerd!.map((x) => <li key={x.wat}>{x.wat}</li>)}</ul></div>
      )}

      <details className="kl-goed"><summary>{goed.length} punten zijn in orde</summary><ul className="kl-ok">{goed.map((f) => <li key={f.sleutel}>{f.titel}{f.detail ? <span className="form-note">{f.detail}</span> : null}</li>)}</ul></details>
      <div className="share no-print"><Printen /></div>
      <div className="notice warn"><p><strong>Geen garantie.</strong> Deze check is een momentopname en ziet niet alles, zoals zwakke wachtwoorden of fouten in maatwerk. Zie de <Link href="/voorwaarden">voorwaarden</Link>.</p></div>
    </>
  );
}
