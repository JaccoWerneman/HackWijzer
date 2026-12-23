import { db } from '@/lib/db';
import { GOOGLE_PER_SITE_PER_MAAND, GRENZEN, PRIJZEN_NAGEKEKEN, WAARSCHUW_BIJ } from '@/lib/verbruik';

const getal = (n: number) => n.toLocaleString('nl-NL');
const dagFmt = new Intl.DateTimeFormat('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const datum = (iso: string) => dagFmt.format(new Date(`${iso}T00:00:00Z`));

export async function Verbruik() {
  const sql = db();
  const [{ er }] = await sql`select to_regclass('hackwijzer.verbruik') is not null as er`;
  if (!er) return <p className="bh-empty">Het tellen staat nog uit. Draai eerst db/009_verbruik.sql in de database.</p>;

  const [dagen, [m]] = await Promise.all([
    sql`with s as (
          select (aangemaakt_op at time zone 'UTC')::date as dag, count(*) filter (where type <> 'diep')::int as gratis, count(*) filter (where type = 'diep')::int as diep
          from hackwijzer.scans where aangemaakt_op > now() - interval '15 days' group by 1),
        v as (
          select dag, sum(aantal) filter (where dienst = 'google')::int as google, sum(aantal) filter (where dienst = 'mail')::int as mail
          from hackwijzer.verbruik group by 1)
        select to_char(d, 'YYYY-MM-DD') as dag, coalesce(gratis, 0) as gratis, coalesce(diep, 0) as diep, coalesce(google, 0) as google, coalesce(mail, 0) as mail
        from generate_series((now() at time zone 'UTC')::date - 13, (now() at time zone 'UTC')::date, interval '1 day') d
        left join s on s.dag = d::date left join v on v.dag = d::date order by d desc`,
    sql`select coalesce(sum(aantal) filter (where dienst = 'google'), 0)::int as google, coalesce(sum(aantal) filter (where dienst = 'mail'), 0)::int as mail,
          (select to_char(min(dag), 'YYYY-MM-DD') from hackwijzer.verbruik) as sinds,
          round(pg_database_size(current_database()) / 1048576.0)::int as mb,
          (select count(distinct website_id)::int from hackwijzer.abonnementen where status in ('actief', 'opgezegd') and loopt_tot > now()) as sites
        from hackwijzer.verbruik where dag >= date_trunc('month', now() at time zone 'UTC')::date`,
  ]);
  const nu = dagen[0];
  const sinds: string | null = m.sinds;
  const pauze = m.google >= GRENZEN.google;
  const meters = [
    { naam: 'Google-controles deze maand', n: m.google, max: GRENZEN.google, uitleg: `Je bewaakt nu ${m.sites} ${m.sites === 1 ? 'website' : 'websites'}. Er is ruimte voor ongeveer ${getal(Math.floor(GRENZEN.google / GOOGLE_PER_SITE_PER_MAAND))}.` },
    { naam: 'Mails vandaag', n: nu.mail, max: GRENZEN.mailDag, uitleg: 'Begint elke nacht opnieuw.' },
    { naam: 'Mails deze maand', n: m.mail, max: GRENZEN.mailMaand, uitleg: 'Alleen mails die Hackwijzer verstuurt.' },
    { naam: 'Ruimte in de database', n: m.mb, max: GRENZEN.databaseMb, eenheid: ' MB', uitleg: 'Inclusief de andere app in deze database. Supabase telt al je projecten in dezelfde organisatie bij elkaar op; de andere zie je hier niet.' },
  ];
  const krap = meters.filter((x) => x.n / x.max >= WAARSCHUW_BIJ);

  return (
    <>
      {pauze && <p className="bh-warn">De Google-controle staat op pauze tot de eerste van de volgende maand. De rest van de bewaking loopt door.</p>}
      <p>{krap.length
        ? <><b>Let op:</b> je zit op 90% of meer bij: {krap.map((x) => x.naam.toLowerCase()).join(', ')}.</>
        : 'Alles wat we hier meten, past ruim in de gratis versies.'}</p>

      <h2>Vandaag</h2>
      <div className="bh-stats">
        {([['Gratis scans', nu.gratis], ['Volledige checks', nu.diep], ['Google-controles', nu.google], ['Mails verstuurd', nu.mail]] as const).map(([l, n]) => (
          <div key={l} className="bh-stat"><span className="bh-stat-v">{getal(n)}</span><span className="bh-stat-l">{l}</span></div>
        ))}
      </div>

      <h2>Hoe dicht zit je bij de grens?</h2>
      <div className="bh-grid vb-meters">
        {meters.map((x) => {
          const deel = x.n / x.max;
          return (
            <div key={x.naam} className="card">
              <h3>{x.naam}</h3>
              <p><b>{getal(x.n)}{x.eenheid}</b> van {getal(x.max)}{x.eenheid} ({deel > 0 && deel < 0.01 ? 'minder dan 1' : Math.floor(deel * 100)}%)</p>
              <div className={`vb-meter${deel >= WAARSCHUW_BIJ ? ' vol' : ''}`} aria-hidden="true"><span style={{ width: `${Math.min(100, deel * 100)}%` }} /></div>
              <p className="bh-muted">{x.uitleg}</p>
            </div>
          );
        })}
      </div>
      <p className="bh-muted">Bij 90% krijg je een mail.</p>

      <h2>Wanneer moet je betalen?</h2>
      <div className="bh-table-wrap">
        <table className="bh-table">
          <thead><tr><th>Dienst</th><th>Betalen vanaf</th><th>Wat het dan kost</th></tr></thead>
          <tbody>
            <tr><td><b>Vercel</b> (website)</td><td>Zodra je gaat verkopen. Het gratis pakket mag niet zakelijk worden gebruikt.</td><td>$ 20 per maand</td></tr>
            <tr><td><b>Render</b> (scanner)</td><td>Niet verplicht. Aan te raden zodra er klanten zijn: de gratis versie heeft 750 uur per maand en één scanner die altijd aan staat, gebruikt er tot 744.</td><td>Vanaf $ 7 per maand</td></tr>
            <tr><td><b>Resend</b> (mail)</td><td>Meer dan 100 mails per dag of 3.000 per maand</td><td>$ 20 per maand</td></tr>
            <tr><td><b>Supabase</b> (database)</td><td>Meer dan 500 MB, over al je projecten in dezelfde organisatie samen</td><td>Vanaf $ 25 per maand</td></tr>
            <tr><td><b>Google</b> (gevaarlijke sites)</td><td>Nooit vanzelf. Google rekent pas vanaf 100.000 controles per maand en wij stoppen bij {getal(GRENZEN.google)}.</td><td>$ 0,50 per 1.000 extra</td></tr>
          </tbody>
        </table>
      </div>
      <p className="bh-muted">Prijzen zonder btw, nagekeken op {PRIJZEN_NAGEKEKEN}. Het verbruik van Vercel en het dataverkeer van Render meten we hier niet. Dat zie je bij die diensten zelf.</p>

      <h2>Per dag</h2>
      <div className="bh-table-wrap">
        <table className="bh-table vb-dagen">
          <thead><tr><th>Dag</th><th>Gratis scans</th><th>Volledige checks</th><th>Google-controles</th><th>Mails</th></tr></thead>
          <tbody>
            {dagen.map((d) => {
              const geteld = sinds !== null && d.dag >= sinds;
              return <tr key={d.dag}><td className="bh-nowrap">{datum(d.dag)}</td><td>{getal(d.gratis)}</td><td>{getal(d.diep)}</td><td>{geteld ? getal(d.google) : '–'}</td><td>{geteld ? getal(d.mail) : '–'}</td></tr>;
            })}
          </tbody>
        </table>
      </div>
      <p className="bh-muted">{sinds ? `Google-controles en mails tellen we sinds ${datum(sinds)}. ` : 'Google-controles en mails tellen we vanaf nu. '}Een dag begint hier om 1 uur &apos;s nachts (in de zomer om 2 uur), net als bij Resend. Verwijderde scans tellen niet mee.</p>
    </>
  );
}
