import 'server-only';
import { geblokkeerdSql } from '@/lib/blokkade';
import { db } from '@/lib/db';
import { newToken } from '@/lib/beheer/crypto';
import { MAIL_LAAG, mailAan, mailRuimte, stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { DAG, neemPoging } from '@/lib/rem';
import { SITE } from '@/lib/site';
import { markeerBevestigd, wisGeweigerd } from '@/lib/wachtlijst';

// Gratis maandelijkse herscan: aanmelden, bevestigen en afmelden. Het scannen en mailen doet de worker (worker/src/herscan.js).

const PER_UUR = 5; // aanmeldingen per IP-adres
const PER_DAG_PER_IP = 8; // zodat een paar mensen de dag niet voor iedereen opmaken
const PER_DAG = 40; // bevestigingsmails van iedereen samen, want er gaan maar 100 gratis mails per dag uit
const MAX_BEVESTIGMAILS = 3; // per adres en website, zodat niemand een ander kan bestoken
export const MAX_SITES = 10; // per e-mailadres

/** Kunnen we mailen en staat de tabel uit db/013_herscan.sql er al? */
let tabel = false;
export async function herscanAan() {
  if (!mailAan()) return false;
  if (!tabel) {
    const [r] = await db()`select to_regclass('hackwijzer.herscans') is not null as er`;
    tabel = Boolean(r.er);
  }
  return tabel;
}

const isToken = (t: string) => /^[A-Za-z0-9_-]{20,100}$/.test(t);

/** Geeft een foutmelding, of null als het gelukt is. Zegt nooit of iemand al aangemeld was. */
export async function meldAan({ email, scanId, nieuws, ipHash }: { email: string; scanId: string; nieuws: boolean; ipHash: string }): Promise<string | null> {
  if (!(await herscanAan())) return 'Aanmelden kan nu even niet. Probeer het later opnieuw.';
  const sql = db();
  const [scan] = await sql`select hostnaam, cijfer from hackwijzer.scans s where id = ${scanId} and type <> 'diep' and status = 'klaar' and cijfer is not null
    and not ${geblokkeerdSql(sql, sql`s.hostnaam`)}`;
  if (!scan) return 'Dit rapport bestaat niet meer. Doe eerst een nieuwe scan.';

  const teVeel = 'Er zijn net te veel aanmeldingen. Probeer het later opnieuw.';
  if (!(await mailRuimte(MAIL_LAAG))) return teVeel;
  const { vol } = await neemPoging([{ sleutel: `herscan:${ipHash}`, max: PER_UUR, minuten: 60 }, { sleutel: `herscan:${ipHash}`, max: PER_DAG_PER_IP, minuten: DAG }, { sleutel: 'herscan', max: PER_DAG, minuten: DAG }]);
  if (vol) return teVeel;
  // Zonder het adres: wie zich afmeldt, is dan ook echt gewist. Dit logboek bewaren we langer.
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'herscan.aanmelding', null, ${ipHash})`;

  await sql`insert into hackwijzer.herscans (email, hostnaam, token, nieuws, laatste_cijfer) values (${email}, ${scan.hostnaam}, ${newToken()}, ${nieuws}, ${scan.cijfer})
    on conflict (lower(email), hostnaam) do update set nieuws = excluded.nieuws, laatste_cijfer = excluded.laatste_cijfer where herscans.status = 'wacht'`;
  // Telt en controleert in één keer, zodat twee klikken tegelijk maar één mail geven.
  const [h] = await sql`update hackwijzer.herscans set bevestigmails = bevestigmails + 1, bevestigmail_op = now()
    where lower(email) = ${email} and hostnaam = ${scan.hostnaam} and status = 'wacht' and bevestigmails < ${MAX_BEVESTIGMAILS}
      and (bevestigmail_op is null or bevestigmail_op < now() - interval '2 minutes')
    returning id, token`;
  if (!h) return null;
  try {
    await stuurMail({
      aan: email, grens: MAIL_LAAG,
      ...maakMail({
        onderwerp: `Bevestig je maandelijkse scan van ${scan.hostnaam}`,
        voorproef: 'Nog één klik, dan houden we je cijfer in de gaten.', kop: 'Nog één klik',
        blokken: [`Iemand vulde dit adres in om ${scan.hostnaam} elke maand gratis te laten scannen. Was jij dat, bevestig het dan hieronder.`,
          'Je krijgt alleen een mail als je cijfer verandert.'],
        knop: { tekst: 'Zet de maandelijkse scan aan', url: `${SITE.url}/herscan/bevestigen/${h.token}` }, kaleLink: true,
        voet: ['Was jij dit niet? Dan hoef je niets te doen. Zonder bevestiging wissen we je adres binnen een week.',
          { tekst: 'Liever meteen?', link: 'Wis mijn adres nu', url: `${SITE.url}/herscan/afmelden/${h.token}` }],
      }),
    });
  } catch (e) {
    console.error('herscanmail:', (e as Error).message);
    await sql`update hackwijzer.herscans set bevestigmails = bevestigmails - 1, bevestigmail_op = null where id = ${h.id}`;
    return 'We konden je geen mail sturen. Klopt het adres? Probeer het straks opnieuw.';
  }
  return null;
}

export async function getHerscan(token: string) {
  if (!isToken(token) || !(await herscanAan())) return null;
  const [h] = await db()`select hostnaam, status, laatste_cijfer from hackwijzer.herscans where token = ${token}`;
  return (h as { hostnaam: string; status: 'wacht' | 'actief'; laatste_cijfer: string } | undefined) ?? null;
}

export async function bevestig(token: string): Promise<'ok' | 'vol' | 'weg'> {
  const h = await getHerscan(token);
  if (!h) return 'weg';
  if (h.status === 'actief') return 'ok';
  const sql = db();
  const [r] = await sql`update hackwijzer.herscans h set status = 'actief', bevestigd_op = now(), volgende_op = now() + interval '1 month'
    where token = ${token} and status = 'wacht'
      and (select count(*) from hackwijzer.herscans x where lower(x.email) = lower(h.email) and x.status = 'actief') < ${MAX_SITES}
    returning email, hostnaam, nieuws`;
  if (!r) return (await getHerscan(token))?.status === 'actief' ? 'ok' : 'vol';
  if (r.nieuws) {
    await sql`insert into hackwijzer.wachtlijst (email, hostnaam, interesse) values (${r.email}, ${r.hostnaam}, 'maandelijks')
      on conflict (lower(email), coalesce(hostnaam, '')) do nothing`;
    await markeerBevestigd(r.email, r.hostnaam);
  }
  return 'ok';
}

/** Verwijdert de aanmelding, ook van de wachtlijst voor dezelfde website. Nog een keer afmelden mag. */
export async function meldAf(token: string) {
  if (!isToken(token) || !(await herscanAan())) return;
  const sql = db();
  const [h] = await sql`delete from hackwijzer.herscans where token = ${token} returning email, hostnaam, status`;
  // Alleen na een bevestiging weten we zeker dat het adres van deze persoon is.
  if (h?.status === 'actief') await sql`delete from hackwijzer.wachtlijst where lower(email) = lower(${h.email}) and hostnaam = ${h.hostnaam}`;
}

/** Mail geweigerd of als spam gemeld: niet meer mailen. Geeft true als dit geen storing voor Beheer is, omdat het geen klant is. */
export async function stopBijWeigering(email: string) {
  if (!(await herscanAan())) return false;
  const sql = db();
  const weg = await sql`delete from hackwijzer.herscans where lower(email) = lower(${email}) returning id`;
  const ookWachtlijst = await wisGeweigerd(email);
  if (!weg.length && !ookWachtlijst) return false;
  const [k] = await sql`select 1 from hackwijzer.klanten where lower(email) = lower(${email})`;
  return !k;
}
