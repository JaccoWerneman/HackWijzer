import Link from 'next/link';
import { AANBOD, euro, verkoopAan, type Product } from '@/lib/aanbod';
import { betalingAangesloten } from '@/lib/betaling';
import { db } from '@/lib/db';
import { mailAan } from '@/lib/mail';
import { InloglinkForm } from './InloglinkForm';
import { bewakingAan } from '@/lib/klant/bewaking';
import { betaaldAction, bureauAction, terugbetaaldAction } from './klant-actions';

const fmt = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeZone: 'Europe/Amsterdam' });
const STATUS: Record<string, string> = { open: 'Niet betaald', betaald: 'Betaald', geannuleerd: 'Geannuleerd', terugbetaald: 'Terugbetaald' };

export async function Klanten() {
  const sql = db();
  const [t] = await sql`select to_regclass('hackwijzer.klanten') is not null as er`;
  if (!t.er) return <p>De tabellen voor klanten staan nog niet in de database. Draai eerst <code>db/006_klanten.sql</code>.</p>;
  const metBureau = await bewakingAan();
  const [bestellingen, klanten, [c]] = await Promise.all([
    sql`select b.*, k.email from hackwijzer.bestellingen b left join hackwijzer.klanten k on k.id = b.klant_id order by (b.herroepen_op is not null and b.status = 'betaald') desc, b.aangemaakt_op desc limit 100`,
    sql`select k.id, k.email, k.aangemaakt_op, k.laatst_ingelogd_op, (select string_agg(hostnaam, ', ' order by hostnaam) from hackwijzer.websites w where w.klant_id = k.id) as sites, ${metBureau ? sql`coalesce((select i.bureau from hackwijzer.klant_instellingen i where i.klant_id = k.id), false)` : sql`false`} as bureau from hackwijzer.klanten k order by k.aangemaakt_op desc limit 100`,
    sql`select (select count(*)::int from hackwijzer.abonnementen a where status in ('actief', 'opgezegd') and loopt_tot > now() and coalesce(to_jsonb(a)->>'proef', 'false') = 'false') as abos,
      (select count(*)::int from hackwijzer.abonnementen a where status = 'actief' and loopt_tot > now() and to_jsonb(a)->>'proef' = 'true') as proef,
      (select coalesce(sum(bedrag_cent), 0)::int from hackwijzer.bestellingen where status = 'betaald' and herroepen_op is null and betaald_op > now() - interval '30 days') as omzet`,
  ]);
  const stand: [string, boolean, string][] = [
    ['Verkoop', verkoopAan(), 'Zet VERKOOP_AAN op 1 in Vercel. Bezoekers zien tot die tijd de wachtlijst.'],
    ['Betaling', betalingAangesloten(), 'Nog te maken, in lib/betaling.ts. Zet bestellingen tot die tijd met de hand op betaald.'],
    ['Mail', mailAan(), 'Zet RESEND_API_KEY in Vercel en Render. Zonder mail kunnen klanten niet zelf inloggen.'],
  ];
  return (
    <>
      <div className="bh-stats">
        {stand.map(([n, aan, uitleg]) => <div key={n} className={`bh-stat${aan ? '' : ' warn'}`}><span className="bh-stat-l">{n}</span><strong>{aan ? 'Staat aan' : 'Staat uit'}</strong>{!aan && <span className="bh-muted">{uitleg}</span>}</div>)}
        <div className="bh-stat"><span className="bh-stat-v">{c.abos}</span><span className="bh-stat-l">Lopende abonnementen</span></div>
        <div className="bh-stat"><span className="bh-stat-v">{c.proef}</span><span className="bh-stat-l">Gratis eerste maand</span></div>
        <div className="bh-stat"><span className="bh-stat-v">{euro(c.omzet)}</span><span className="bh-stat-l">Omzet, 30 dagen</span></div>
      </div>

      <h2>Bestellingen</h2>
      <p className="bh-muted">Zelf testen? <Link href="/bestellen">Plaats een bestelling</Link>, zet hem hieronder op betaald en maak een inloglink.</p>
      {bestellingen.length === 0 ? <p className="bh-empty">Nog geen bestellingen.</p> : (
        <div className="bh-table-wrap"><table className="bh-table">
          <thead><tr><th>Nummer</th><th>Wat</th><th>Website</th><th>Klant</th><th>Status</th><th>Acties</th></tr></thead>
          <tbody>{bestellingen.map((b) => {
            const terug = b.status === 'betaald' && b.herroepen_op;
            return (
              <tr key={b.id} className={terug ? 'bh-row-warn' : undefined}>
                <td className="bh-nowrap">{String(b.nummer)}<div className="bh-muted">{fmt.format(b.aangemaakt_op)}</div></td>
                <td>{AANBOD[b.product as Product].naam}<div className="bh-muted">{euro(b.bedrag_cent)}</div></td>
                <td>{b.hostnaam}</td><td>{b.email ?? 'Account verwijderd'}</td>
                <td>{terug ? 'Herroepen, nog terugbetalen' : STATUS[b.status]}</td>
                <td className="bh-actions">
                  {b.status === 'open' && <form action={betaaldAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="nummer" value={String(b.nummer)} /><button className="bh-link">Zet op betaald</button></form>}
                  {b.status === 'betaald' && <form action={terugbetaaldAction}><input type="hidden" name="id" value={b.id} /><button className="bh-link danger">Zet op terugbetaald</button></form>}
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>
      )}

      <h2>Klanten</h2>
      {klanten.length === 0 ? <p className="bh-empty">Nog geen klanten.</p> : (
        <div className="bh-table-wrap"><table className="bh-table">
          <thead><tr><th>E-mailadres</th><th>Websites</th><th>Sinds</th><th>Laatst ingelogd</th><th>Eigen logo</th><th>Inloglink</th></tr></thead>
          <tbody>{klanten.map((k) => (
            <tr key={k.id}><td>{k.email}</td><td>{k.sites ?? '–'}</td><td className="bh-nowrap">{fmt.format(k.aangemaakt_op)}</td><td className="bh-nowrap">{k.laatst_ingelogd_op ? fmt.format(k.laatst_ingelogd_op) : '–'}</td><td>{metBureau ? <form action={bureauAction}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="aan" value={k.bureau ? '0' : '1'} />{k.bureau && 'Aan '}<button className="bh-link">{k.bureau ? 'Zet uit' : 'Zet aan'}</button></form> : 'Draai db/007'}</td><td><InloglinkForm id={k.id} /></td></tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
