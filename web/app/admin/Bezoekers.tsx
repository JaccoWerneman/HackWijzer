import Link from 'next/link';
import { db } from '@/lib/db';
import { BRON_SOORTEN, type BronSoort } from '@/lib/bronnen';

// Elke periode bestaat uit even lange stukken, zodat staven onderling eerlijk te vergelijken zijn.
const PERIODES = {
  '7': { label: '7 dagen', dagen: 7, stap: 1, per: 'per dag' },
  '30': { label: '30 dagen', dagen: 30, stap: 1, per: 'per dag' },
  '91': { label: '13 weken', dagen: 91, stap: 7, per: 'per week' },
  '364': { label: '52 weken', dagen: 364, stap: 28, per: 'per 4 weken' },
} as const;

const getal = (n: number) => n.toLocaleString('nl-NL');
const dagFmt = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const datum = (iso: string, plus = 0) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plus);
  return dagFmt.format(d);
};
const landNaam = new Intl.DisplayNames(['nl'], { type: 'region' });

export async function Bezoekers({ periode }: { periode?: string }) {
  const sql = db();
  const [{ er }] = await sql`select to_regclass('hackwijzer.bezoeken') is not null as er`;
  if (!er) return <p className="bh-empty">Het meten staat nog uit. Draai eerst db/004_bezoeken.sql in de database.</p>;

  const sleutel = (periode && periode in PERIODES ? periode : '30') as keyof typeof PERIODES;
  const p = PERIODES[sleutel];
  const [d] = await sql`select to_char(v - ${p.dagen - 1}::int, 'YYYY-MM-DD') as van, to_char(v - ${2 * p.dagen - 1}::int, 'YYYY-MM-DD') as vorig_van,
      (select to_char(min(dag), 'YYYY-MM-DD') from hackwijzer.bezoeken) as sinds
    from (select (now() at time zone 'Europe/Amsterdam')::date as v) x`;
  const van: string = d.van, vorigVan: string = d.vorig_van, sinds: string | null = d.sinds;

  const [totalen, staven, bronnen, paginas, landen, apparaten, campagnes] = await Promise.all([
    sql`select dag >= ${van}::date as nu, count(distinct bezoeker)::int as bezoekers,
          count(*) filter (where soort = 'pagina')::int as weergaven,
          count(distinct bezoeker) filter (where soort = 'scan')::int as scans,
          count(distinct bezoeker) filter (where soort = 'aanmelding')::int as aanmeldingen
        from hackwijzer.bezoeken where dag >= ${vorigVan}::date group by 1`,
    sql`select to_char(s, 'YYYY-MM-DD') as start, count(distinct b.bezoeker)::int as n
        from generate_series(${van}::date, ${van}::date + ${p.dagen - 1}::int, make_interval(days => ${p.stap})) s
        left join hackwijzer.bezoeken b on b.dag >= s::date and b.dag < s::date + ${p.stap}::int
        group by s order by s`,
    // Een scan hoort bij de bron waarmee die bezoeker die dag als eerste binnenkwam.
    sql`with per as (
          select bezoeker, (array_agg(bron order by id) filter (where bron is not null))[1] as bron,
                 (array_agg(bron_soort order by id) filter (where bron is not null))[1] as soort,
                 bool_or(soort = 'scan') as scande
          from hackwijzer.bezoeken where dag >= ${van}::date group by bezoeker)
        select coalesce(bron, 'Onbekend') as naam, soort, count(*)::int as n, count(*) filter (where scande)::int as scans
        from per group by 1, 2 order by n desc, naam limit 15`,
    sql`select pad as naam, count(distinct bezoeker)::int as n from hackwijzer.bezoeken
        where dag >= ${van}::date and soort = 'pagina' group by 1 order by n desc, naam limit 15`,
    sql`select land as naam, count(distinct bezoeker)::int as n from hackwijzer.bezoeken
        where dag >= ${van}::date group by 1 order by n desc limit 10`,
    sql`select apparaat as naam, count(distinct bezoeker)::int as n from hackwijzer.bezoeken
        where dag >= ${van}::date group by 1 order by n desc`,
    sql`select campagne as naam, count(distinct bezoeker)::int as n from hackwijzer.bezoeken
        where dag >= ${van}::date and campagne is not null group by 1 order by n desc limit 10`,
  ]);

  const leeg = { bezoekers: 0, weergaven: 0, scans: 0, aanmeldingen: 0 };
  const nu = totalen.find((r) => r.nu) ?? leeg;
  const toen = totalen.find((r) => !r.nu) ?? leeg;
  // Pas vergelijken als de vorige periode helemaal gemeten is.
  const vergelijk = sinds !== null && sinds <= vorigVan;
  const max = Math.max(1, ...staven.map((r) => r.n));
  const bereik = (start: string) => (p.stap === 1 ? datum(start) : `${datum(start)} t/m ${datum(start, p.stap - 1)}`);
  const elkeLabel = Math.ceil(staven.length / 8);

  return (
    <>
      <p className="bh-filterlinks">
        {Object.entries(PERIODES).map(([k, v]) => (
          <Link key={k} href={`/admin?tab=bezoekers&periode=${k}`} aria-current={k === sleutel ? 'page' : undefined}>{v.label}</Link>
        ))}
      </p>

      <div className="bh-stats">
        <Tegel label="Bezoekers" nu={nu.bezoekers} toen={toen.bezoekers} vergelijk={vergelijk} />
        <Tegel label="Bekeken pagina's" nu={nu.weergaven} toen={toen.weergaven} vergelijk={vergelijk} />
        <Tegel label="Deden een scan" nu={nu.scans} toen={toen.scans} vergelijk={vergelijk}
          extra={nu.bezoekers ? `${Math.round((nu.scans / nu.bezoekers) * 100)}% van de bezoekers` : undefined} />
        <Tegel label="Meldden zich aan" nu={nu.aanmeldingen} toen={toen.aanmeldingen} vergelijk={vergelijk} />
      </div>
      <p className="bh-muted">
        {sinds ? `Gemeten sinds ${datum(sinds)}. ` : 'Er is nog geen bezoek gemeten. '}
        {vergelijk ? `Vergeleken met de ${p.label} ervoor.` : sinds && 'De vergelijking met de vorige periode verschijnt zodra die helemaal gemeten is.'}
      </p>

      <div className="card bz-card">
        <h3>Bezoekers {p.per}</h3>
        <div className="bz-bars">
          {staven.map((r, i) => (
            <div key={r.start} className="bz-bar" tabIndex={0} aria-label={`${bereik(r.start)}: ${r.n} bezoekers`}>
              <span className="bz-tip" aria-hidden="true"><b>{getal(r.n)}</b> {bereik(r.start)}</span>
              <span className="bz-vlak"><span style={{ height: `${(r.n / max) * 100}%` }} /></span>
              <span className="bz-label" aria-hidden="true">{i % elkeLabel === 0 ? datum(r.start) : ''}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bh-grid">
        <Lijst titel="Waar ze vandaan komen" leeg="Nog geen bezoekers." kop={['Bron', 'Bezoekers', 'Scans']}
          rijen={bronnen.map((r) => ({ naam: r.naam, sub: r.soort && r.soort !== 'direct' ? BRON_SOORTEN[r.soort as BronSoort] : undefined, n: r.n, extra: r.scans }))} />
        <Lijst titel="Meest bekeken pagina's" leeg="Nog geen pagina's bekeken." kop={['Pagina', 'Bezoekers']}
          rijen={paginas.map((r) => ({ naam: r.naam === '/' ? 'Voorpagina' : r.naam === '/rapport' ? 'Rapporten' : r.naam, n: r.n }))} />
        <Lijst titel="Landen" leeg="Nog geen bezoekers." kop={['Land', 'Bezoekers']}
          rijen={landen.map((r) => ({ naam: r.naam ? landNaam.of(r.naam) ?? r.naam : 'Onbekend', n: r.n }))} />
        <Lijst titel="Apparaten" leeg="Nog geen bezoekers." kop={['Apparaat', 'Bezoekers']} rijen={apparaten.map((r) => ({ naam: r.naam, n: r.n }))} />
        <Lijst titel="Campagnes" kop={['Campagne', 'Bezoekers']} rijen={campagnes.map((r) => ({ naam: r.naam, n: r.n }))}
          leeg="Zet ?utm_source=linkedin&utm_campaign=naam achter een link die je deelt, dan zie je hier wat hij oplevert." />
      </div>

      <h2>Waar mensen op zoeken</h2>
      <p>Zoekwoorden geeft Google niet door aan websites. Je vindt ze, met je plek in de zoekresultaten, in <a href="https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Ahackwijzer.nl" target="_blank" rel="noreferrer">Google Search Console</a> en <a href="https://www.bing.com/webmasters" target="_blank" rel="noreferrer">Bing Webmaster Tools</a>.</p>

      <details className="bh-hint">
        <summary>Hoe wordt er geteld?</summary>
        <p>Zonder cookies. Iemand telt één keer per dag mee; wie morgen terugkomt, telt opnieuw. &quot;Direct&quot; betekent dat de browser geen vorige site doorgaf, bijvoorbeeld bij een getypt adres, een bladwijzer of een link in een app. Herkenbare zoekrobots, bezoekers die in hun browser aangeven niet gevolgd te willen worden en apparaten waarop jij bij Beheer bent ingelogd, tellen niet mee.</p>
      </details>
    </>
  );
}

function Tegel({ label, nu, toen, vergelijk, extra }: { label: string; nu: number; toen: number; vergelijk: boolean; extra?: string }) {
  const verschil = nu - toen;
  const tekst = !vergelijk ? null
    : verschil === 0 ? 'Gelijk gebleven'
    : `${verschil > 0 ? '▲' : '▼'} ${getal(Math.abs(verschil))} ${verschil > 0 ? 'meer' : 'minder'}${toen >= 20 ? ` (${Math.round((Math.abs(verschil) / toen) * 100)}%)` : ''}`;
  return (
    <div className="bh-stat">
      <span className="bh-stat-v">{getal(nu)}</span>
      <span className="bh-stat-l">{label}</span>
      {extra && <span className="bh-muted">{extra}</span>}
      {tekst && <span className={verschil < 0 ? 'bh-stat-note bz-min' : 'bh-stat-note'}>{tekst}</span>}
    </div>
  );
}

type Rij = { naam: string; sub?: string; n: number; extra?: number };

function Lijst({ titel, kop, rijen, leeg }: { titel: string; kop: string[]; rijen: Rij[]; leeg: string }) {
  const max = Math.max(1, ...rijen.map((r) => r.n));
  return (
    <div className="card bz-card">
      <h3>{titel}</h3>
      {rijen.length === 0 ? <p className="bh-muted">{leeg}</p> : (
        <table className="bz-lijst">
          <thead><tr>{kop.map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead>
          <tbody>
            {rijen.map((r) => (
              <tr key={`${r.naam}|${r.sub ?? ''}`}>
                <td><span>{r.naam}</span>{r.sub && <span className="bz-sub">{r.sub}</span>}
                  <span className="bz-streep"><span style={{ width: `${(r.n / max) * 100}%` }} /></span></td>
                <td>{getal(r.n)}</td>
                {r.extra !== undefined && <td>{getal(r.extra)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
