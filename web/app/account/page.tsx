import Link from 'next/link';
import { AANBOD, euro, type Product } from '@/lib/aanbod';
import { db } from '@/lib/db';
import { eisKlant } from '@/lib/klant/sessie';
import { bewakingAan, instellingenVan, signalenVan } from '@/lib/klant/bewaking';
import { BEDENKTIJD_DAGEN } from '@/lib/klant/winkel';
import { meldingenAction, opzeggenAction, uitloggenAction, waarschuwingenAction } from './actions';
import { AccountWegForm, ToevoegForm } from './forms';

export const dynamic = 'force-dynamic';

const datum = (d: Date | string) => new Date(d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
const STATUS: Record<string, string> = { open: 'Nog niet betaald', betaald: 'Betaald', geannuleerd: 'Geannuleerd', terugbetaald: 'Terugbetaald' };

type Meting = { cijfer: string; punten: number; op: string };

/** Verloop van de punten. De lijn is versiering bij de cijfers ernaast, daarom verborgen voor schermlezers. */
function Verloop({ m }: { m: Meting[] }) {
  if (m.length < 2) return null;
  const punt = (x: Meting, i: number) => `${4 + (i * 112) / (m.length - 1)},${36 - (x.punten * 32) / 100}`;
  const [ex, ey] = punt(m[m.length - 1], m.length - 1).split(',');
  return <svg className="kl-verloop" viewBox="0 0 124 40" width="124" height="40" aria-hidden="true"><polyline points={m.map(punt).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx={ex} cy={ey} r="3.5" fill="currentColor" /></svg>;
}

export default async function Page() {
  const k = await eisKlant();
  const sql = db();
  const [sites, abos, bestellingen, huis, signalen, kanWaarschuwen] = await Promise.all([
    sql`select w.id, w.hostnaam, w.bewijs_status, m.metingen, l.status as laatste_status,
        (select count(*)::int from jsonb_array_elements(r.resultaat->'findings') f where not (f->>'ok')::boolean and f->>'ernst' <> 'info') as punten_open,
        exists(select 1 from hackwijzer.bestellingen b where b.website_id = w.id and b.status = 'betaald' and b.herroepen_op is null) as besteld
      from hackwijzer.websites w
      left join lateral (select json_agg(x order by x.op) as metingen from (select cijfer, punten, klaar_op as op from hackwijzer.scans where website_id = w.id and status = 'klaar' order by klaar_op desc limit 12) x) m on true
      left join lateral (select status from hackwijzer.scans where website_id = w.id order by aangemaakt_op desc limit 1) l on true
      left join lateral (select resultaat from hackwijzer.scans where website_id = w.id and status = 'klaar' order by klaar_op desc limit 1) r on true
      where w.klant_id = ${k.id} order by w.hostnaam`,
    sql`select a.*, w.hostnaam from hackwijzer.abonnementen a join hackwijzer.websites w on w.id = a.website_id
      where a.klant_id = ${k.id} and a.status <> 'gestopt' and a.loopt_tot > now() order by w.hostnaam`,
    sql`select id, nummer, hostnaam, product, bedrag_cent, status, aangemaakt_op, herroepen_op,
        (status = 'betaald' and herroepen_op is null and to_jsonb(b)->>'verlenging_van' is null and betaald_op > now() - make_interval(days => ${BEDENKTIJD_DAGEN})) as herroepbaar
      from hackwijzer.bestellingen b where klant_id = ${k.id} order by aangemaakt_op desc limit 100`,
    instellingenVan(k.id), signalenVan(k.id), bewakingAan(),
  ]);

  return (
    <div className="wrap page kl">
      <div className="kl-kop">
        <div><h1>Mijn websites</h1><p className="form-note">Ingelogd als {k.email}</p></div>
        <form action={uitloggenAction}><button className="btn btn-ghost">Uitloggen</button></form>
      </div>

      <ul className="kl-sites">
        {sites.map((w) => {
          const m: Meting[] = w.metingen ?? [];
          const nu = m.at(-1), vorig = m.at(-2);
          const bezig = w.laatste_status === 'wacht' || w.laatste_status === 'bezig';
          const verschil = nu && vorig ? nu.punten - vorig.punten : 0;
          return (
            <li key={w.id}>
              <Link href={`/account/website/${w.id}`} className="kl-site">
                {nu ? <span className={`kl-cijfer g-${nu.cijfer}`}>{nu.cijfer}</span> : <span className="kl-cijfer kl-leeg" aria-label="nog geen cijfer">–</span>}
                <span className="kl-site-tekst">
                  <strong>{w.hostnaam}</strong>
                  {signalen.has(w.id) && <span className="kl-signaal">{signalen.get(w.id)}</span>}
                  <span>
                    {bezig ? 'De check loopt nu' : nu ? `${w.punten_open === 0 ? 'Geen open punten' : `${w.punten_open} ${w.punten_open === 1 ? 'punt' : 'punten'} open`} · gecontroleerd op ${datum(nu.op)}`
                      : !w.besteld ? 'Nog niet volledig gecontroleerd' : w.bewijs_status === 'goed' ? 'Klaar om te controleren' : 'Laat zien dat deze website van jou is'}
                  </span>
                </span>
                {nu && vorig && <span className="kl-trend"><Verloop m={m} /><span>{verschil > 0 ? `${verschil} punten omhoog` : verschil < 0 ? `${-verschil} punten omlaag` : 'gelijk gebleven'}</span></span>}
              </Link>
            </li>
          );
        })}
      </ul>
      {sites.length === 0 && <p>Je hebt nog geen websites in je account.</p>}
      <ToevoegForm />

      {abos.length > 0 && <>
        <h2>Bewaking</h2>
        <ul className="kl-lijst">
          {abos.map((a) => (
            <li key={a.id}>
              <span><strong>{a.hostnaam}</strong><br />{a.proef ? `Gratis eerste maand, tot ${datum(a.loopt_tot)}. Stopt vanzelf.` : <>{a.elke_dagen === 14 ? 'Elke twee weken een controle' : 'Elke maand een controle'}. {a.status === 'opgezegd' ? `Opgezegd, loopt nog tot ${datum(a.loopt_tot)}.` : a.betaald_tot && a.betaald_tot < new Date() ? 'De afschrijving voor deze maand loopt.' : `Betaald tot ${datum(a.betaald_tot ?? a.loopt_tot)}.${a.betaald_tot ? ' Daarna schrijven we weer een maand af.' : ''}`}</>}</span>
              {a.status === 'actief' && a.product === 'maand' && !a.proef && <form action={opzeggenAction}><input type="hidden" name="id" value={a.id} /><button className="kl-link">Opzeggen</button></form>}
            </li>
          ))}
        </ul>
      </>}

      {bestellingen.length > 0 && <>
        <h2>Bestellingen</h2>
        <ul className="kl-lijst">
          {bestellingen.map((b) => (
            <li key={b.id}>
              <span><strong>{AANBOD[b.product as Product].naam}</strong> voor {b.hostnaam}<br />Nummer {String(b.nummer)}, {datum(b.aangemaakt_op)}, {euro(b.bedrag_cent)}. {b.herroepen_op && b.status === 'betaald' ? 'Ongedaan gemaakt, je krijgt je geld terug' : STATUS[b.status]}.</span>
              {b.herroepbaar && <Link href={`/herroepen?nummer=${b.nummer}`}>Ongedaan maken</Link>}
            </li>
          ))}
        </ul>
      </>}

      <h2>Instellingen</h2>
      {huis.bureau && <div className="kl-instelling"><span>{huis.naam ? `Klantrapporten staan op naam van ${huis.naam}.` : 'Zet je eigen naam en logo op klantrapporten.'}</span><Link href="/account/huisstijl" className="btn btn-ghost">{huis.naam ? 'Wijzig' : 'Stel in'}</Link></div>}
      {kanWaarschuwen && <form action={waarschuwingenAction} className="kl-instelling">
        <span>{huis.waarschuwingen ? 'Bij bewaking krijg je een mail bij een nieuw lek, een aflopend certificaat of domeinnaam, als je site offline is, als er iets vreemds op verschijnt en bij een nieuwe domeinnaam die op de jouwe lijkt.' : 'Je krijgt tussendoor geen waarschuwingen, ook niet als je site offline is of er iets vreemds op verschijnt.'}</span>
        <input type="hidden" name="aan" value={huis.waarschuwingen ? '0' : '1'} />
        <button className="btn btn-ghost">{huis.waarschuwingen ? 'Zet uit' : 'Zet aan'}</button>
      </form>}
      <form action={meldingenAction} className="kl-instelling">
        <span>{k.meldingen ? 'Je krijgt na elke automatische controle een mail.' : 'Je krijgt geen mail na een automatische controle.'}</span>
        <input type="hidden" name="aan" value={k.meldingen ? '0' : '1'} />
        <button className="btn btn-ghost">{k.meldingen ? 'Zet uit' : 'Zet aan'}</button>
      </form>
      <form action={uitloggenAction} className="kl-instelling"><span>Ingelogd op een apparaat dat je niet meer gebruikt?</span><input type="hidden" name="overal" value="1" /><button className="btn btn-ghost">Overal uitloggen</button></form>
      <details className="kl-weg"><summary>Account verwijderen</summary><AccountWegForm /></details>
    </div>
  );
}
