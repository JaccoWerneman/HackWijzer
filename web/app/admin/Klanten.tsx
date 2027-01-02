import Link from 'next/link';
import { AANBOD, euro, verkoopAan, type Product } from '@/lib/aanbod';
import { betalingAangesloten } from '@/lib/betaling';
import { db } from '@/lib/db';
import { mollieModus } from '@/lib/mollie';
import { mailAan } from '@/lib/mail';
import { TerugbetaalForm } from './TerugbetaalForm';
import { InloglinkForm } from './InloglinkForm';
import { bewakingAan } from '@/lib/klant/bewaking';
import { storingAan } from '@/lib/storing';
import { betaaldAction, bureauAction, terugbetaaldAction, testAction } from './klant-actions';

const fmt = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeZone: 'Europe/Amsterdam' });
const STATUS: Record<string, string> = { open: 'Niet betaald', betaald: 'Betaald', geannuleerd: 'Geannuleerd', terugbetaald: 'Terugbetaald' };

export async function Klanten() {
  const sql = db();
  const [t] = await sql`select to_regclass('hackwijzer.klanten') is not null as er`;
  if (!t.er) return <p>De tabellen voor klanten staan nog niet in de database. Draai eerst <code>db/006_klanten.sql</code>.</p>;
  const metBureau = await bewakingAan();
  const metTest = await storingAan();
  const modus = mollieModus();
  const betaling = await betalingAangesloten();
  const [bestellingen, klanten, [c]] = await Promise.all([
    sql`select b.*, k.email from hackwijzer.bestellingen b left join hackwijzer.klanten k on k.id = b.klant_id order by (b.herroepen_op is not null and b.status = 'betaald') desc, b.aangemaakt_op desc limit 100`,
    sql`select k.id, k.email, k.aangemaakt_op, k.laatst_ingelogd_op, (select string_agg(hostnaam, ', ' order by hostnaam) from hackwijzer.websites w where w.klant_id = k.id) as sites, ${metBureau ? sql`coalesce((select i.bureau from hackwijzer.klant_instellingen i where i.klant_id = k.id), false)` : sql`false`} as bureau from hackwijzer.klanten k order by k.aangemaakt_op desc limit 100`,
    // Zonder bestelling (met de hand gegeven) of met een testbestelling is een abonnement geen verkoop.
    sql`with a as (select coalesce(to_jsonb(x)->>'proef', 'false') = 'true' as proef, x.bestelling_id is null or coalesce(to_jsonb(b)->>'test', 'false') = 'true' as test
        from hackwijzer.abonnementen x left join hackwijzer.bestellingen b on b.id = x.bestelling_id where x.status in ('actief', 'opgezegd') and x.loopt_tot > now()),
      o as (select bedrag_cent, coalesce(to_jsonb(b)->>'test', 'false') = 'true' as test from hackwijzer.bestellingen b where status = 'betaald' and herroepen_op is null and betaald_op > now() - interval '30 days')
      select (select count(*)::int from a where not proef and not test) as abos, (select count(*)::int from a where proef and not test) as proef, (select count(*)::int from a where test) as abos_test,
        (select coalesce(sum(bedrag_cent), 0)::int from o where not test) as omzet, (select count(*)::int from o where test) as tests`,
  ]);
  const stand: [string, boolean, string][] = [
    ['Verkoop', verkoopAan(), 'Zet VERKOOP_AAN op 1 in Vercel. Bezoekers zien tot die tijd de wachtlijst.'],
    ['Betaling', betaling, modus ? 'Draai eerst db/012_mollie.sql.' : 'Zet MOLLIE_API_KEY in Vercel. Zet bestellingen tot die tijd met de hand op betaald.'],
    ['Mail', mailAan(), 'Zet RESEND_API_KEY in Vercel en Render. Zonder mail kunnen klanten niet zelf inloggen.'],
  ];
  return (
    <>
      <div className="bh-stats">
        {stand.map(([n, aan, uitleg]) => <div key={n} className={`bh-stat${aan ? '' : ' warn'}`}><span className="bh-stat-l">{n}</span><strong>{aan ? 'Staat aan' : 'Staat uit'}</strong>{n === 'Betaling' && aan && modus === 'test' && <span className="bh-muted">In testmodus. Alleen jij kunt afrekenen, met nepgeld.</span>}{!aan && <span className="bh-muted">{uitleg}</span>}</div>)}
        <div className="bh-stat"><span className="bh-stat-v">{c.abos}</span><span className="bh-stat-l">Lopende abonnementen</span>{c.abos_test > 0 && <span className="bh-stat-note">plus {c.abos_test} als test</span>}</div>
        <div className="bh-stat"><span className="bh-stat-v">{c.proef}</span><span className="bh-stat-l">Gratis eerste maand</span></div>
        <div className="bh-stat"><span className="bh-stat-v">{euro(c.omzet)}</span><span className="bh-stat-l">Omzet, 30 dagen</span>{c.tests > 0 && <span className="bh-stat-note">zonder {c.tests} {c.tests === 1 ? 'testbestelling' : 'testbestellingen'}</span>}</div>
      </div>

      <h2>Bestellingen</h2>
      <p className="bh-muted">Zelf testen? <Link href="/bestellen">Plaats een bestelling</Link>, zet hem hieronder op betaald en maak een inloglink. Wat je bestelt terwijl je bij Beheer bent ingelogd, telt vanzelf als test.</p>
      {bestellingen.length === 0 ? <p className="bh-empty">Nog geen bestellingen.</p> : (
        <div className="bh-table-wrap"><table className="bh-table">
          <thead><tr><th>Nummer</th><th>Wat</th><th>Website</th><th>Klant</th><th>Status</th><th>Acties</th></tr></thead>
          <tbody>{bestellingen.map((b) => {
            const terug = b.status === 'betaald' && b.herroepen_op;
            return (
              <tr key={b.id} className={terug ? 'bh-row-warn' : undefined}>
                <td className="bh-nowrap">{String(b.nummer)}{b.test && <span className="bh-tag">test</span>}<div className="bh-muted">{fmt.format(b.aangemaakt_op)}</div></td>
                <td>{AANBOD[b.product as Product].naam}<div className="bh-muted">{euro(b.bedrag_cent)}</div></td>
                <td>{b.hostnaam}</td><td>{b.email ?? 'Account verwijderd'}</td>
                <td>{terug ? (b.verlenging_van ? 'Te veel betaald, nog terugbetalen' : 'Herroepen, nog terugbetalen') : b.verlenging_van && b.status === 'betaald' ? 'Betaald, volgende maand' : STATUS[b.status]}</td>
                <td className="bh-actions">
                  {b.status === 'open' && <form action={betaaldAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="nummer" value={String(b.nummer)} /><button className="bh-link">Zet op betaald</button></form>}
                  {b.status === 'betaald' && betaling && b.betaal_ref?.startsWith('tr_') && b.mollie_modus === modus ? <TerugbetaalForm id={b.id} bedrag={euro(b.bedrag_cent)} />
                    : b.status === 'betaald' && <form action={terugbetaaldAction}><input type="hidden" name="id" value={b.id} /><button className="bh-link danger">Zet op terugbetaald</button></form>}
                  {metTest && <form action={testAction}><input type="hidden" name="id" value={b.id} /><input type="hidden" name="test" value={b.test ? '0' : '1'} /><button className="bh-link">{b.test ? 'Telt toch mee' : 'Dit is een test'}</button></form>}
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
