import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { bewakingVan, instellingenVan } from '@/lib/klant/bewaking';
import { opVolgorde } from '@/lib/stappenplan';
import { laadWebsite } from '../laad';
import { Bericht } from './Bericht';
import './klantrapport.css';

export const dynamic = 'force-dynamic';

const BETEKENIS: Record<string, string> = { A: 'Goed op orde', B: 'Kleine verbeterpunten', C: 'Een paar dingen om aan te pakken', D: 'Duidelijke zwakke plekken', E: 'Serieuze problemen', F: 'Direct actie nodig' };
const ERNST: Record<string, string> = { kritiek: 'Met spoed', hoog: 'Belangrijk', middel: 'Aanpakken', laag: 'Klein punt', info: 'Tip' };
const datum = (d: Date | string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ check?: string }> };

// De titel wordt de naam van de pdf.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { website } = await laadWebsite((await params).id);
  return { title: { absolute: `Beveiligingsrapport ${website.hostnaam}` }, robots: { index: false, follow: false } };
}

/** Rapport voor de klant van een webbouwer: begrijpelijk, met eigen logo, zonder paden en technische details. */
export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { klant, website, rapport: r } = await laadWebsite(id, (await searchParams).check);
  const huis = await instellingenVan(klant.id);
  if (!huis.bureau) redirect('/voor-webbouwers');
  if (!huis.naam) redirect('/account/huisstijl');
  if (!r) redirect(`/account/website/${id}`);
  const { stand } = await bewakingVan(id);
  const open = opVolgorde(r.findings);
  const goed = r.findings.filter((f) => f.ok);
  const w = r.wijzigingen;
  return (
    <div className="wrap narrow page kr">
      <p className="crumbs no-print"><Link href={`/account/website/${id}`}>Terug naar {website.hostnaam}</Link> · <Link href="/account/huisstijl">Logo en naam wijzigen</Link></p>
      <article>
        <Bericht>
          <div className="kr-kop">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {huis.logo ? <img src={huis.logo} alt={huis.naam} className="kl-logo" /> : <strong className="kr-naam">{huis.naam}</strong>}
            <span>{datum(r.meta.gescand_op)}</span>
          </div>
          <h1>Beveiligingsrapport</h1>
          <p className="kr-host">{website.hostnaam}</p>
        </Bericht>
        <div className="report-head">
          <div className={`big-grade g-${r.cijfer}`} aria-label={`Cijfer ${r.cijfer}`}>{r.cijfer}</div>
          <div>
            <p className="kl-betekenis"><strong>{BETEKENIS[r.cijfer]}</strong></p>
            <p>{r.punten} van de 100 punten{w && w.punten_was !== r.punten ? `, vorige keer ${w.punten_was}` : ''}. {goed.length} onderdelen in orde, {open.length === 0 ? 'geen open punten' : open.length === 1 ? '1 open punt' : `${open.length} open punten`}.</p>
          </div>
        </div>

        {w && w.opgelost.length > 0 && <section><h2>Opgelost sinds {datum(w.sinds)}</h2><ul className="kl-ok">{w.opgelost.map((x) => <li key={x.sleutel}>{x.titel}</li>)}</ul></section>}

        {open.length > 0 && <section>
          <h2>Wat aandacht vraagt</h2>
          {open.map((f) => <div key={f.sleutel} className="kr-punt"><h3>{f.titel} <span>{f.regelt ? `Regelt ${f.regelt}` : ERNST[f.ernst]}</span></h3><p>{f.uitleg}{f.regelt ? ` ${f.oplossing}` : ''}</p></div>)}
        </section>}

        <section><h2>Wat in orde is</h2><ul className="kl-ok kr-goed">{goed.map((f) => <li key={f.sleutel}>{f.titel}</li>)}</ul></section>

        {stand && <section><h2>Doorlopende bewaking</h2>
          <p>Deze website wordt tussendoor gecontroleerd op bereikbaarheid, nieuwe lekken, het certificaat en de domeinnaam.{stand.cert_tot && new Date(stand.cert_tot) > new Date() ? ` Het certificaat is geldig tot ${datum(stand.cert_tot)}.` : ''}</p></section>}

        <div className="kr-voet">
          <p><strong>{huis.naam}</strong>{huis.contact && <><br />{huis.contact}</>}</p>
          <p>Dit rapport is een momentopname en geen garantie dat de website veilig is. Zwakke wachtwoorden en fouten in maatwerk zijn van buitenaf niet te zien. Gecontroleerd met Hackwijzer.</p>
        </div>
      </article>
    </div>
  );
}
