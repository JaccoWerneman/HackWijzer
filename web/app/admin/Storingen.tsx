import Link from 'next/link';
import { db } from '@/lib/db';
import { mailAan } from '@/lib/mail';
import { BEHEER_MAIL, storingAan, type Storing } from '@/lib/storing';

const fmt = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });

/** Smalle balk boven de andere tabbladen, alleen als er nu iets mis is. */
export async function StoringBalk() {
  if (!(await storingAan())) return null;
  const open = await db()<Storing[]>`select * from hackwijzer.storingen where opgelost_op is null order by begonnen_op`;
  if (!open.length) return null;
  return <p className="bh-storing" role="alert"><b>{open.length === 1 ? open[0].titel : `Er zijn ${open.length} storingen`}.</b> <Link href="/admin">Bekijk wat er mis is</Link></p>;
}

export async function Storingen() {
  if (!(await storingAan())) return <p className="bh-muted">De storingscontrole staat nog uit. Draai eerst <code>db/010_storing.sql</code>.</p>;
  const sql = db();
  const [rijen, [h]] = await Promise.all([
    sql<Storing[]>`(select * from hackwijzer.storingen where opgelost_op is null) union all
      (select * from hackwijzer.storingen where opgelost_op > now() - interval '30 days' order by opgelost_op desc limit 10) order by begonnen_op desc`,
    sql`select max(gezien_op) filter (where naam = 'scanner') as scanner, max(gezien_op) filter (where naam = 'controle') as controle,
      coalesce(max(gezien_op) filter (where naam = 'controle') < now() - interval '30 minutes', true) as oud from hackwijzer.hartslag`,
  ]);
  const open = rijen.filter((s) => !s.opgelost_op), voorbij = rijen.filter((s) => s.opgelost_op);
  return (
    <div className={`bh-storingen${open.length || h.oud ? ' warn' : ''}`}>
      <h2>{open.length === 0 ? (h.oud ? 'De storingscontrole draait niet' : 'Geen storingen') : open.length === 1 ? 'Er is een storing' : `Er zijn ${open.length} storingen`}</h2>
      {open.map((s) => (
        <div key={s.id} className="bh-storing-rij">
          <b>{s.titel}</b> <span className="bh-muted">sinds {fmt.format(s.begonnen_op)}, {s.gemaild_op ? `gemaild om ${fmt.format(s.gemaild_op)}` : 'nog niet gemaild'}</span>
          <p>{s.uitleg}</p>
        </div>
      ))}
      <p className="bh-muted">
        Laatst gecontroleerd: {h.controle ? fmt.format(h.controle) : 'nog nooit'}. Laatste teken van de scanner: {h.scanner ? fmt.format(h.scanner) : 'nog nooit'}.
        {h.oud && ' De controle hoort elke tien minuten te lopen. Draait de wekker uit db/011_wekker.sql?'}
        {mailAan() ? ` Bij een storing krijg je een mail op ${BEHEER_MAIL}.` : ' Mail staat uit, dus je krijgt geen mail bij een storing.'}
      </p>
      {voorbij.length > 0 && (
        <details>
          <summary>Voorbij in de afgelopen 30 dagen</summary>
          <ul>{voorbij.map((s) => <li key={s.id}>{s.titel} <span className="bh-muted">{fmt.format(s.begonnen_op)} tot {fmt.format(s.opgelost_op!)}</span></li>)}</ul>
        </details>
      )}
    </div>
  );
}
