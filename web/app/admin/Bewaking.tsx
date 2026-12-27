import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { bewakingAan, uitbreidingAan } from '@/lib/klant/bewaking';

const fmt = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
const dag = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeZone: 'Europe/Amsterdam' });
const UUR = 3600e3;

type Site = {
  id: string; hostnaam: string; email: string; klant_id: string; mails: boolean; bewijs_status: string; gestopt: boolean; geblokkeerd: boolean;
  product: string; status: string; proef: boolean; test: boolean; loopt_tot: Date; volgende_check_op: Date;
  online: boolean | null; fouten: number | null; volgende_online_op: Date | null; stuk_sinds: Date | null;
  lekken_op: Date | null; hack_op: Date | null; google_op: Date | null; nepsite_op: Date | null;
};
type Open = { id: string; website_id: string; titel: string; aangemaakt_op: Date; gemaild_op: Date | null };

/** De worker onthoudt wanneer hij wéér kijkt: na 10 minuten, of na 2 als het net misging. Daaruit volgt de laatste keer. */
function laatstOnline(s: Site) {
  if (!s.volgende_online_op || (s.online === null && !s.fouten)) return null;
  return new Date(s.volgende_online_op.getTime() - (s.fouten === 1 || s.fouten === 2 ? 2 : 10) * 60e3);
}

/** Waarom kijken we niet naar deze site, terwijl er wel een abonnement loopt? */
const reden = (s: Site) => (s.geblokkeerd ? 'Staat op de blokkeerlijst' : s.gestopt ? 'De code van de klant is weg, ook na een week uitstel' : s.bewijs_status !== 'goed' ? 'De klant heeft het eigendom nog niet bewezen' : null);

export async function Bewaking() {
  if (!(await bewakingAan()) || !(await uitbreidingAan())) return <p>De bewaking staat nog niet in de database. Draai eerst <code>db/007_bewaking.sql</code> en <code>db/008_uitbreiding.sql</code>.</p>;
  const sql = db();
  const [sites, open] = await Promise.all([
    sql<Site[]>`select w.id, w.hostnaam, w.bewijs_status, w.bewijs_gestopt_op is not null as gestopt, k.id as klant_id, k.email, coalesce(i.waarschuwingen, true) as mails,
        ${geblokkeerdSql(sql, sql`w.hostnaam`)} as geblokkeerd,
        a.product, a.status, a.proef, a.loopt_tot, a.volgende_check_op, a.bestelling_id is null or coalesce(to_jsonb(o)->>'test', 'false') = 'true' as test,
        b.online, b.fouten, b.volgende_online_op, b.stuk_sinds, b.lekken_op, b.hack_op, b.google_op, b.nepsite_op
      from hackwijzer.abonnementen a join hackwijzer.websites w on w.id = a.website_id join hackwijzer.klanten k on k.id = w.klant_id
      left join hackwijzer.bewaking b on b.website_id = w.id left join hackwijzer.klant_instellingen i on i.klant_id = k.id
      left join hackwijzer.bestellingen o on o.id = a.bestelling_id
      where a.status in ('actief', 'opgezegd') and a.loopt_tot > now() order by lower(k.email), w.hostnaam`,
    sql<Open[]>`select id, website_id, titel, aangemaakt_op, gemaild_op from hackwijzer.meldingen where opgelost_op is null order by aangemaakt_op desc`,
  ]);
  if (!sites.length) return <p className="bh-empty">Er wordt nu geen website bewaakt.</p>;

  const nu = Date.now();
  const perSite = Map.groupBy(open, (m) => m.website_id);
  const actief = sites.filter((s) => !reden(s));
  const onderdelen = (s: Site) => {
    const o = laatstOnline(s);
    // Per onderdeel: laatste keer, en na hoeveel uur het te lang geleden is.
    return ([['Bereikbaar', o, 0.7], ['Hackalarm', s.hack_op, 26], ['Lekken', s.lekken_op, 26], ['Google', s.google_op, 26], ['Nepsites', s.nepsite_op, 38]] as [string, Date | null, number][])
      .map(([naam, op, uur]) => ({ naam, op, oud: Boolean(op && nu - op.getTime() > uur * UUR) }));
  };
  const achter = actief.filter((s) => onderdelen(s).some((x) => x.oud)).length;
  const meldingen = sites.reduce((n, s) => n + (perSite.get(s.id)?.length ?? 0), 0);
  const plat = actief.filter((s) => s.online === false).length;
  const stats: [string, number, boolean][] = [['Bewaakte websites', actief.length, false], ['Niet bereikbaar', plat, plat > 0], ['Open waarschuwingen', meldingen, meldingen > 0], ['Te lang niet nagekeken', achter, achter > 0]];

  return (
    <>
      <div className="bh-stats">
        {stats.map(([label, n, warn]) => <div key={label} className={`bh-stat${warn ? ' warn' : ''}`}><span className="bh-stat-v">{n}</span><span className="bh-stat-l">{label}</span></div>)}
      </div>
      {[...Map.groupBy(sites, (s) => s.klant_id).values()].map((l) => (
        <section key={l[0].klant_id}>
          <h2 className="bh-klant">{l[0].email}{!l[0].mails && <span className="bh-tag">wil geen waarschuwingsmails</span>}</h2>
          <div className="bh-table-wrap"><table className="bh-table">
            <thead><tr><th>Website</th><th>Laatst nagekeken</th><th>Open waarschuwingen</th><th>Abonnement</th></tr></thead>
            <tbody>{l.map((s) => {
              const niet = reden(s), w = perSite.get(s.id) ?? [];
              return (
                <tr key={s.id} className={niet || w.length ? 'bh-row-warn' : undefined}>
                  <td><b>{s.hostnaam}</b><div>{niet ? <span className="bh-status s-wacht">Wordt niet bewaakt</span>
                    : s.online === false ? <span className="bh-status s-mislukt">Niet bereikbaar</span>
                    : s.online ? <span className="bh-status s-klaar">Bereikbaar</span> : <span className="bh-status">Nog niet bekeken</span>}</div>
                    {niet && <div className="bh-muted">{niet}</div>}</td>
                  <td>{niet ? '–' : <ul className="bh-kaal">{onderdelen(s).map((x) => <li key={x.naam}><span className="bh-muted">{x.naam}</span> <span className={x.oud ? 'bh-warn' : 'bh-nowrap'}>{x.op ? fmt.format(x.op) : 'nog niet gelukt'}{x.oud && ', te lang geleden'}</span></li>)}</ul>}</td>
                  <td>{w.length === 0 ? 'Geen' : <ul className="bh-kaal">{w.map((m) => <li key={m.id}><b>{m.titel}</b><div className="bh-muted">Sinds {fmt.format(m.aangemaakt_op)}, {m.gemaild_op ? 'klant is gemaild' : 'klant is nog niet gemaild'}</div></li>)}</ul>}</td>
                  <td>{s.proef ? 'Gratis eerste maand' : s.product === 'jaar' ? 'Per jaar' : 'Per maand'}{s.test && <span className="bh-tag">test</span>}
                    <div className="bh-muted">{s.status === 'opgezegd' ? 'Opgezegd, stopt' : 'Loopt tot'} {dag.format(s.loopt_tot)}</div>
                    {s.volgende_check_op < s.loopt_tot && <div className="bh-muted">Volgende volledige check {dag.format(s.volgende_check_op)}</div>}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
        </section>
      ))}
    </>
  );
}
