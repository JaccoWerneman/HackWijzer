import Link from 'next/link';
import QRCode from 'qrcode';
import { db } from '@/lib/db';
import { adminSecret, decrypt, encrypt, newTotpSecret, otpauthUrl, sha256 } from '@/lib/beheer/crypto';
import { anyAdmin, currentSession, type Sessie } from '@/lib/beheer/session';
import {
  logoutAction, cancelScanAction, deleteScanAction, retryScanAction, removeBlockAction, endOtherSessionAction,
  revokeInviteAction, removeAdminAction,
} from './actions';
import { SetupForm, LoginForm, CodeForm, TotpSetupForm, BlockForm, PasswordForm, NewCodesForm, InviteForm, AcceptInviteForm } from './forms';
import { Bezoekers } from './Bezoekers';
import { Bewaking } from './Bewaking';
import { Klanten } from './Klanten';
import { StoringBalk, Storingen } from './Storingen';
import { Verbruik } from './Verbruik';
import './beheer.css';

export const dynamic = 'force-dynamic';

const TABS = [
  ['overzicht', 'Overzicht'],
  ['bezoekers', 'Bezoekers'],
  ['scans', 'Scans'],
  ['klanten', 'Klanten'],
  ['bewaking', 'Bewaking'],
  ['verbruik', 'Verbruik'],
  ['blokkeren', 'Blokkeerlijst'],
  ['beveiliging', 'Beveiliging'],
  ['logboek', 'Logboek'],
] as const;
type Tab = (typeof TABS)[number][0];

const fmt = new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Amsterdam' });
const when = (d: Date | string | null) => (d ? fmt.format(new Date(d)) : '–');

function Shell({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="page bh-auth">
      <div className="wrap">
        <div className="bh-box">
          <span className="eyebrow">Beheer</span>
          <h1>{title}</h1>
          {intro}
          {children}
        </div>
      </div>
    </section>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (!adminSecret()) {
    return (
      <Shell title="Beheer staat nog uit">
        <p>Zet in Vercel een omgevingsvariabele <code>ADMIN_SECRET</code> met een lange willekeurige tekst (minstens 24 tekens) en zet de site opnieuw live. Daarna kun je hier de beheerder aanmaken.</p>
      </Shell>
    );
  }

  if (!(await anyAdmin())) {
    return (
      <Shell title="Beheerder aanmaken" intro={<p>Er is nog geen beheerder. Maak het eerste account aan. Daarna koppel je een authenticator-app op je telefoon.</p>}>
        <SetupForm />
      </Shell>
    );
  }

  const sp = await searchParams;
  const s = await currentSession();
  if (sp.uitnodiging && (!s || s.stap !== 'klaar')) {
    const token = String(sp.uitnodiging).slice(0, 100);
    const [inv] = await db()`select naam from hackwijzer.beheer_uitnodigingen
      where token_hash = ${sha256(token)} and gebruikt_op is null and verloopt_op > now()`;
    if (!inv) {
      return (
        <Shell title="Uitnodiging niet geldig">
          <p>Deze uitnodiging is verlopen of al gebruikt. Vraag degene die je uitnodigde om een nieuwe link.</p>
        </Shell>
      );
    }
    return (
      <Shell title="Welkom bij Beheer" intro={<p>Je bent uitgenodigd om mee te beheren. Kies je inloggegevens. Daarna koppel je een authenticator-app op je telefoon.</p>}>
        <AcceptInviteForm token={token} />
      </Shell>
    );
  }
  if (!s) {
    return (
      <Shell title="Inloggen bij Beheer">
        <LoginForm />
      </Shell>
    );
  }

  if (s.stap === 'wachtwoord' && s.beheerder.totp_aan) {
    return (
      <Shell title="Vul je code in" intro={<p>Open je authenticator-app en vul de code van 6 cijfers voor Hackwijzer Beheer in.</p>}>
        <CodeForm />
        <form action={logoutAction}><button className="bh-link">Annuleren</button></form>
      </Shell>
    );
  }

  if (s.stap === 'wachtwoord') {
    const sql = db();
    const [b] = await sql`select totp_geheim from hackwijzer.beheerders where id = ${s.beheerder.id}`;
    let secret = b.totp_geheim ? decrypt(b.totp_geheim) : '';
    if (!secret) {
      secret = newTotpSecret();
      await sql`update hackwijzer.beheerders set totp_geheim = ${encrypt(secret)} where id = ${s.beheerder.id} and totp_geheim is null`;
    }
    const url = otpauthUrl(secret, s.beheerder.email);
    const svg = await QRCode.toString(url, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' });
    return (
      <Shell title="Tweestapsverificatie instellen" intro={<p>Beheer is alleen te openen met je wachtwoord <b>én</b> een code van je telefoon. Zo kan niemand binnen met alleen je wachtwoord.</p>}>
        <ol className="bh-steps">
          <li>Open een authenticator-app op je telefoon, zoals de app Wachtwoorden van Apple, Google Authenticator of Microsoft Authenticator.</li>
          <li>Scan deze QR-code met die app.</li>
        </ol>
        <div className="bh-qr" role="img" aria-label="QR-code om te scannen met je authenticator-app" dangerouslySetInnerHTML={{ __html: svg }} />
        <details className="bh-hint">
          <summary>Kun je niet scannen? Typ dan deze sleutel over</summary>
          <code className="bh-secret">{secret.match(/.{1,4}/g)?.join(' ')}</code>
        </details>
        <ol className="bh-steps" start={3}><li>Vul de code in die de app nu laat zien.</li></ol>
        <TotpSetupForm />
      </Shell>
    );
  }

  const tab: Tab = (TABS.find(([k]) => k === sp.tab)?.[0] ?? 'overzicht') as Tab;

  return (
    <section className="page bh">
      <div className="wrap">
        <div className="bh-top">
          <h1>Beheer</h1>
          <div className="bh-who">
            <span>{s.beheerder.email}</span>
            <form action={logoutAction}><button className="btn btn-ghost bh-small">Uitloggen</button></form>
          </div>
        </div>
        <nav className="bh-tabs" aria-label="Onderdelen van Beheer">
          {TABS.map(([k, label]) => (
            <Link key={k} href={k === 'overzicht' ? '/admin' : `/admin?tab=${k}`} aria-current={k === tab ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        {tab !== 'overzicht' && <StoringBalk />}
        {tab === 'overzicht' && <><Storingen /><Overzicht /></>}
        {tab === 'bezoekers' && <Bezoekers periode={sp.periode} />}
        {tab === 'scans' && <Scans q={sp.q} status={sp.status} />}
        {tab === 'klanten' && <Klanten />}
        {tab === 'bewaking' && <Bewaking />}
        {tab === 'verbruik' && <Verbruik />}
        {tab === 'blokkeren' && <Blokkeren />}
        {tab === 'beveiliging' && <Beveiliging s={s} />}
        {tab === 'logboek' && <Logboek alleenBeheer={sp.alleen === 'beheer'} />}
      </div>
    </section>
  );
}

/* ---------- Overzicht ---------- */

async function Overzicht() {
  const sql = db();
  const [c] = await sql`select
      count(*) filter (where aangemaakt_op > date_trunc('day', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam')::int as vandaag,
      count(*) filter (where aangemaakt_op > now() - interval '7 days')::int as week,
      count(*) filter (where aangemaakt_op > now() - interval '30 days')::int as maand,
      count(distinct hostnaam) filter (where aangemaakt_op > now() - interval '30 days')::int as domeinen,
      count(distinct aanvrager_ip_hash) filter (where aangemaakt_op > now() - interval '30 days')::int as bezoekers,
      count(*) filter (where status = 'wacht')::int as wacht,
      count(*) filter (where status = 'bezig')::int as bezig,
      count(*) filter (where status = 'mislukt' and aangemaakt_op > now() - interval '7 days')::int as mislukt
    from hackwijzer.scans`;
  const cijfers = await sql`select cijfer, count(*)::int as n from hackwijzer.scans
    where status = 'klaar' and cijfer is not null and aangemaakt_op > now() - interval '30 days' group by cijfer`;
  const perDag = await sql`select to_char(d, 'DD-MM') as dag, coalesce(n, 0)::int as n
    from generate_series((now() at time zone 'Europe/Amsterdam')::date - 13, (now() at time zone 'Europe/Amsterdam')::date, interval '1 day') d
    left join (select (aangemaakt_op at time zone 'Europe/Amsterdam')::date as dag, count(*) as n
                 from hackwijzer.scans where aangemaakt_op > now() - interval '15 days' group by 1) x on x.dag = d::date
    order by d`;
  const laatste = await sql<ScanRow[]>`select id, hostnaam, status, cijfer, aangemaakt_op, type from hackwijzer.scans order by aangemaakt_op desc limit 8`;
  const totaal = cijfers.reduce((a, r) => a + r.n, 0);
  const maxDag = Math.max(1, ...perDag.map((r) => r.n));

  return (
    <>
      <div className="bh-stats">
        <Stat label="Scans vandaag" value={c.vandaag} />
        <Stat label="Afgelopen 7 dagen" value={c.week} />
        <Stat label="Afgelopen 30 dagen" value={c.maand} />
        <Stat label="Verschillende sites (30 d)" value={c.domeinen} />
        <Stat label="Verschillende aanvragers (30 d)" value={c.bezoekers} />
        <Stat label="In de wachtrij" value={c.wacht + c.bezig} note={c.bezig ? `${c.bezig} bezig` : undefined} />
        <Stat label="Mislukt (7 d)" value={c.mislukt} warn={c.mislukt > 0} href={c.mislukt ? '/admin?tab=scans&status=mislukt' : undefined} />
      </div>

      <div className="bh-grid">
        <div className="card">
          <h3>Scans per dag</h3>
          <div className="bh-bars" role="img" aria-label="Aantal scans per dag over de afgelopen 14 dagen">
            {perDag.map((r) => (
              <div key={r.dag} className="bh-bar" title={`${r.dag}: ${r.n}`}>
                <span className="bh-bar-n">{r.n || ''}</span>
                <span className="bh-bar-fill" style={{ height: `${(r.n / maxDag) * 100}%` }} />
                <span className="bh-bar-l">{r.dag.slice(0, 2)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Cijfers (30 dagen)</h3>
          {totaal === 0 ? <p>Nog geen afgeronde scans.</p> : (
            <ul className="bh-dist">
              {['A', 'B', 'C', 'D', 'E', 'F'].map((g) => {
                const n = cijfers.find((r) => r.cijfer === g)?.n ?? 0;
                return (
                  <li key={g}>
                    <span className={`bh-g g-${g}`}>{g}</span>
                    <span className="bh-dist-bar"><span style={{ width: `${(n / totaal) * 100}%` }} className={`g-${g}`} /></span>
                    <span className="bh-dist-n">{n}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <h2>Laatste scans</h2>
      <ScanTable rows={laatste} compact />
      <p><Link href="/admin?tab=scans">Alle scans bekijken</Link></p>
    </>
  );
}

function Stat({ label, value, note, warn, href }: { label: string; value: number; note?: string; warn?: boolean; href?: string }) {
  const inner = (<><span className="bh-stat-v">{value.toLocaleString('nl-NL')}</span><span className="bh-stat-l">{label}</span>{note && <span className="bh-stat-note">{note}</span>}</>);
  return href
    ? <Link href={href} className={`bh-stat${warn ? ' warn' : ''}`}>{inner}</Link>
    : <div className={`bh-stat${warn ? ' warn' : ''}`}>{inner}</div>;
}

/* ---------- Scans ---------- */

const STATUS: Record<string, string> = { wacht: 'Wacht', bezig: 'Bezig', klaar: 'Klaar', mislukt: 'Mislukt', geannuleerd: 'Geannuleerd' };

type ScanRow = { id: string; hostnaam: string; status: string; cijfer: string | null; aangemaakt_op: Date; type?: string; fout?: string | null };

function ScanTable({ rows, compact = false }: { rows: readonly ScanRow[] | ScanRow[]; compact?: boolean }) {
  if (!rows.length) return <p className="bh-empty">Geen scans gevonden.</p>;
  return (
    <div className="bh-table-wrap">
      <table className="bh-table">
        <thead><tr><th>Wanneer</th><th>Website</th><th>Cijfer</th><th>Status</th>{!compact && <th>Acties</th>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="bh-nowrap">{when(r.aangemaakt_op)}</td>
              <td>{r.type === 'diep' ? r.hostnaam : <Link href={`/rapport/${r.id}`} target="_blank">{r.hostnaam}</Link>}{r.type && r.type !== 'gratis' && <span className="bh-tag">{r.type}</span>}
                {!compact && r.fout && <div className="bh-muted">{r.fout}</div>}</td>
              <td>{r.cijfer ? <span className={`bh-g g-${r.cijfer}`}>{r.cijfer}</span> : '–'}</td>
              <td><span className={`bh-status s-${r.status}`}>{STATUS[r.status] ?? r.status}</span></td>
              {!compact && (
                <td className="bh-actions">
                  {(r.status === 'wacht' || r.status === 'bezig') && (
                    <form action={cancelScanAction}><input type="hidden" name="id" value={r.id} /><button className="bh-link">Annuleren</button></form>
                  )}
                  {r.status === 'mislukt' && (
                    <form action={retryScanAction}><input type="hidden" name="id" value={r.id} /><button className="bh-link">Opnieuw</button></form>
                  )}
                  <form action={deleteScanAction}><input type="hidden" name="id" value={r.id} /><button className="bh-link danger">Verwijderen</button></form>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Scans({ q, status }: { q?: string; status?: string }) {
  const sql = db();
  const zoek = (q || '').trim().toLowerCase().slice(0, 100);
  const st = status && STATUS[status] ? status : '';
  const rows = await sql<ScanRow[]>`select id, hostnaam, status, cijfer, aangemaakt_op, type, fout from hackwijzer.scans
    where (${zoek} = '' or hostnaam like ${'%' + zoek.replace(/[\\%_]/g, '\\$&') + '%'})
      and (${st} = '' or status = ${st})
    order by aangemaakt_op desc limit 100`;
  return (
    <>
      <form className="bh-inline bh-filter" action="/admin">
        <input type="hidden" name="tab" value="scans" />
        <input name="q" defaultValue={zoek} placeholder="Zoek op website" aria-label="Zoek op website" />
        <select name="status" defaultValue={st} aria-label="Status">
          <option value="">Alle statussen</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn btn-ghost bh-small">Zoeken</button>
      </form>
      <p className="bh-muted">Hooguit 100 scans, nieuwste eerst. Verwijderen haalt het rapport ook voor de bezoeker weg.</p>
      <ScanTable rows={rows} />
    </>
  );
}

/* ---------- Blokkeerlijst ---------- */

async function Blokkeren() {
  const rows = await db()`select hostnaam, reden, toegevoegd_op from hackwijzer.blocklist order by toegevoegd_op desc`;
  return (
    <>
      <p>Websites op deze lijst kunnen niet gescand worden, ook niet via www. Gebruik dit als een eigenaar vraagt om niet gescand te worden.</p>
      <BlockForm />
      {rows.length === 0 ? <p className="bh-empty">De lijst is leeg.</p> : (
        <div className="bh-table-wrap">
          <table className="bh-table">
            <thead><tr><th>Website</th><th>Reden</th><th>Sinds</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.hostnaam}>
                  <td>{r.hostnaam}</td><td>{r.reden || '–'}</td><td className="bh-nowrap">{when(r.toegevoegd_op)}</td>
                  <td><form action={removeBlockAction}><input type="hidden" name="hostnaam" value={r.hostnaam} /><button className="bh-link danger">Weghalen</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ---------- Beveiliging ---------- */

async function Beveiliging({ s }: { s: Sessie }) {
  const sql = db();
  const [{ over }] = await sql`select count(*)::int as over from hackwijzer.beheer_reservecodes where beheerder_id = ${s.beheerder.id} and gebruikt_op is null`;
  const sessies = await sql`select id, apparaat, aangemaakt_op, laatst_gezien_op from hackwijzer.beheer_sessies
    where beheerder_id = ${s.beheerder.id} and stap = 'klaar' and verloopt_op > now() order by laatst_gezien_op desc`;
  return (
    <div className="bh-grid">
      <div className="card">
        <h3>Tweestapsverificatie <span className="bh-status s-klaar">Staat aan</span></h3>
        <p>Bij elke keer inloggen vragen we naast je wachtwoord om een code uit je authenticator-app. Je hebt nog <b>{over}</b> {over === 1 ? 'reservecode' : 'reservecodes'}.</p>
        {over <= 3 && <p className="bh-warn">Maak nieuwe reservecodes, je hebt er bijna geen meer.</p>}
        <p className="bh-muted">Nieuwe codes maken maakt de oude ongeldig.</p>
        <NewCodesForm />
      </div>
      <div className="card">
        <h3>Waar je bent ingelogd</h3>
        <ul className="bh-sessions">
          {sessies.map((x) => (
            <li key={x.id}>
              <span><b>{x.apparaat || 'Onbekend apparaat'}</b>{x.id === s.id && <span className="bh-tag">dit apparaat</span>}<br />
                <span className="bh-muted">Ingelogd {when(x.aangemaakt_op)}, laatst actief {when(x.laatst_gezien_op)}</span></span>
              {x.id !== s.id && <form action={endOtherSessionAction}><input type="hidden" name="id" value={x.id} /><button className="bh-link danger">Uitloggen</button></form>}
            </li>
          ))}
        </ul>
        {sessies.length > 1 && <form action={endOtherSessionAction}><input type="hidden" name="id" value="alle" /><button className="btn btn-ghost bh-small">Overal anders uitloggen</button></form>}
        <p className="bh-muted">Na 2 uur niets doen of 12 uur na inloggen moet je opnieuw inloggen.</p>
      </div>
      <BeheerTeam s={s} />
      <div className="card">
        <h3>Wachtwoord wijzigen</h3>
        <PasswordForm />
      </div>
    </div>
  );
}

async function BeheerTeam({ s }: { s: Sessie }) {
  const sql = db();
  const team = await sql`select id, email, totp_aan, laatst_ingelogd_op from hackwijzer.beheerders order by aangemaakt_op`;
  const open = await sql`select id, naam, verloopt_op from hackwijzer.beheer_uitnodigingen
    where gebruikt_op is null and verloopt_op > now() order by aangemaakt_op desc`;
  return (
    <div className="card">
      <h3>Wie kan in Beheer</h3>
      <ul className="bh-sessions">
        {team.map((b) => (
          <li key={b.id}>
            <span><b>{b.email}</b>{b.id === s.beheerder.id && <span className="bh-tag">jij</span>}<br />
              <span className="bh-muted">{b.totp_aan ? `Laatst ingelogd ${when(b.laatst_ingelogd_op)}` : 'Moet de authenticator-app nog koppelen'}</span></span>
            {b.id !== s.beheerder.id && <form action={removeAdminAction}><input type="hidden" name="id" value={b.id} /><button className="bh-link danger">Verwijderen</button></form>}
          </li>
        ))}
        {open.map((u) => (
          <li key={u.id}>
            <span><b>Uitnodiging{u.naam ? ` voor ${u.naam}` : ''}</b><br /><span className="bh-muted">Nog niet gebruikt, geldig tot {when(u.verloopt_op)}</span></span>
            <form action={revokeInviteAction}><input type="hidden" name="id" value={u.id} /><button className="bh-link danger">Intrekken</button></form>
          </li>
        ))}
      </ul>
      <p className="bh-muted">Iemand toevoegen? Maak een uitnodigingslink en stuur die zelf door. Die persoon kiest zelf een wachtwoord en koppelt een eigen authenticator-app. Iedereen in Beheer kan alles.</p>
      <InviteForm />
    </div>
  );
}

/* ---------- Logboek ---------- */

const ACTIES: Record<string, string> = {
  'scan.gratis': 'Gratis scan aangevraagd',
  'klant.herroepen': 'Klant maakte aankoop ongedaan',
  'beheer.bestelling_betaald': 'Bestelling op betaald gezet',
  'beheer.bestelling_terugbetaald': 'Bestelling op terugbetaald gezet',
  'beheer.bestelling_mollie_terug': 'Bestelling terugbetaald via Mollie',
  'beheer.bestelling_test': 'Bestelling als test gemarkeerd', 'beheer.bestelling_echt': 'Bestelling telt weer mee als omzet',
  'beheer.eigen_logo_aan': 'Rapport met eigen logo aangezet', 'beheer.eigen_logo_uit': 'Rapport met eigen logo uitgezet',
  'beheer.inloglink_gemaakt': 'Inloglink voor klant gemaakt',
  'beheer.aangemaakt': 'Beheerder aangemaakt',
  'beheer.ingelogd': 'Ingelogd',
  'beheer.ingelogd_met_reservecode': 'Ingelogd met reservecode',
  'beheer.inloggen_mislukt': 'Inloggen mislukt',
  'beheer.code_te_vaak_fout': 'Te vaak een foute code',
  'beheer.uitgelogd': 'Uitgelogd',
  'beheer.tweestaps_aan': 'Tweestapsverificatie aangezet',
  'beheer.reservecodes_vernieuwd': 'Nieuwe reservecodes gemaakt',
  'beheer.wachtwoord_gewijzigd': 'Wachtwoord gewijzigd',
  'beheer.sessie_beeindigd': 'Andere sessie uitgelogd',
  'beheer.overal_uitgelogd': 'Overal anders uitgelogd',
  'beheer.scan_geannuleerd': 'Scan geannuleerd',
  'beheer.scan_verwijderd': 'Scan verwijderd',
  'beheer.scan_opnieuw': 'Scan opnieuw in de wachtrij',
  'beheer.blokkade_toegevoegd': 'Op blokkeerlijst gezet',
  'beheer.blokkade_verwijderd': 'Van blokkeerlijst gehaald',
  'beheer.uitnodiging_gemaakt': 'Uitnodiging gemaakt',
  'beheer.uitnodiging_ingetrokken': 'Uitnodiging ingetrokken',
  'beheer.uitnodiging_gebruikt': 'Account aangemaakt via uitnodiging',
  'beheer.beheerder_verwijderd': 'Beheerder verwijderd',
};

async function Logboek({ alleenBeheer }: { alleenBeheer: boolean }) {
  const rows = await db()`select id, actor, actie, doel, tijdstip from hackwijzer.audit_log
    where (${!alleenBeheer} or actie like 'beheer.%') order by tijdstip desc limit 150`;
  return (
    <>
      <p className="bh-filterlinks">
        <Link href="/admin?tab=logboek" aria-current={!alleenBeheer ? 'page' : undefined}>Alles</Link>
        <Link href="/admin?tab=logboek&alleen=beheer" aria-current={alleenBeheer ? 'page' : undefined}>Alleen Beheer</Link>
      </p>
      {rows.length === 0 ? <p className="bh-empty">Nog niets gebeurd.</p> : (
        <div className="bh-table-wrap">
          <table className="bh-table">
            <thead><tr><th>Wanneer</th><th>Wat</th><th>Waarop</th><th>Wie</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.actie.includes('mislukt') || r.actie.includes('te_vaak') ? 'bh-row-warn' : undefined}>
                  <td className="bh-nowrap">{when(r.tijdstip)}</td>
                  <td>{ACTIES[r.actie] ?? r.actie}</td>
                  <td>{r.doel || '–'}</td>
                  <td className="bh-muted">{r.actor || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
