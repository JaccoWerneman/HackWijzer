import 'server-only';
import { db } from '@/lib/db';
import { newToken } from '@/lib/beheer/crypto';
import { MAIL_LAAG, mailAan, mailRuimte, stuurMail } from '@/lib/mail';
import { maakMail } from '@/lib/mailopmaak';
import { DAG, neemPoging } from '@/lib/rem';
import { SITE } from '@/lib/site';

// Wachtlijst voor de volledige check, bewaking en herstel. Pas na een klik in de bevestigingsmail staat iemand er echt op.

const PER_UUR = 5; // aanmeldingen per IP-adres
const PER_DAG = 30; // bevestigingsmails van iedereen samen, want er gaan maar 100 gratis mails per dag uit
const PER_DAG_ZONDER_MAIL = 200;
const PER_DAG_PER_IP = 8;
const MAX_BEVESTIGMAILS = 3; // per e-mailadres, zodat niemand een ander kan bestoken

const isToken = (t: string) => /^[A-Za-z0-9_-]{20,100}$/.test(t);

/** Kunnen we mailen en zijn de kolommen uit db/014_wachtlijst_en_volgorde.sql er al? Zo niet, dan slaan we op zonder bevestiging. */
let kolommen = false;
async function metBevestiging() {
  if (!kolommen) {
    const [r] = await db()`select 1 from information_schema.columns where table_schema = 'hackwijzer' and table_name = 'wachtlijst' and column_name = 'bevestigmail_op'`;
    kolommen = Boolean(r);
  }
  return kolommen && mailAan();
}

type Aanmelding = { email: string; host: string | null; scanId: string | null; interesse: string; ipHash: string };

/** bevestigen = er is nog een klik in de mail nodig. Zegt nooit of iemand al aangemeld was. */
export async function meldAanWachtlijst({ email, host, scanId, interesse, ipHash }: Aanmelding): Promise<{ fout: string; status: number } | { bevestigen: boolean }> {
  const sql = db();
  const bevestigen = await metBevestiging();
  const druk = { fout: `Er zijn vandaag te veel aanmeldingen. Probeer het morgen opnieuw, of mail ons op ${SITE.email}.`, status: 429 };
  if (bevestigen && !(await mailRuimte(MAIL_LAAG))) return druk;
  const { vol } = await neemPoging([{ sleutel: `wachtlijst:${ipHash}`, max: PER_UUR, minuten: 60 }, { sleutel: `wachtlijst:${ipHash}`, max: PER_DAG_PER_IP, minuten: DAG },
    { sleutel: 'wachtlijst', max: bevestigen ? PER_DAG : PER_DAG_ZONDER_MAIL, minuten: DAG }]);
  if (vol === 'wachtlijst') return druk;
  if (vol) return { fout: 'Je hebt je al een paar keer aangemeld. Probeer het later nog eens.', status: 429 };
  // Zonder het adres: wie zich afmeldt, is dan ook echt gewist. Dit logboek bewaren we langer.
  await sql`insert into hackwijzer.audit_log (actor, actie, doel, ip_hash) values ('bezoeker', 'wachtlijst', null, ${ipHash})`;

  if (!bevestigen) {
    await sql`insert into hackwijzer.wachtlijst (email, hostnaam, scan_id, interesse, ip_hash) values (${email}, ${host}, ${scanId}, ${interesse}, ${ipHash})
      on conflict (lower(email), coalesce(hostnaam, '')) do update set interesse = excluded.interesse`;
    return { bevestigen: false };
  }

  await sql`insert into hackwijzer.wachtlijst (email, hostnaam, scan_id, interesse, ip_hash, token) values (${email}, ${host}, ${scanId}, ${interesse}, ${ipHash}, ${newToken()})
    on conflict (lower(email), coalesce(hostnaam, '')) do update set interesse = excluded.interesse`;
  // Telt en controleert in één keer. Wie al bevestigd is of zich voor de bevestigingsmails aanmeldde, krijgt geen mail.
  const [w] = await sql`update hackwijzer.wachtlijst set bevestigmails = bevestigmails + 1, bevestigmail_op = now()
    where lower(email) = ${email} and coalesce(hostnaam, '') = ${host ?? ''} and token is not null and bevestigd_op is null
      and (bevestigmail_op is null or bevestigmail_op < now() - interval '2 minutes')
      and (select sum(x.bevestigmails) from hackwijzer.wachtlijst x where lower(x.email) = ${email}) < ${MAX_BEVESTIGMAILS}
    returning id, token`;
  if (!w) return { bevestigen: true };
  try {
    await stuurMail({
      aan: email, grens: MAIL_LAAG,
      ...maakMail({
        onderwerp: 'Bevestig je aanmelding bij Hackwijzer',
        voorproef: 'Nog één klik, dan hoor je het als eerste.', kop: 'Nog één klik',
        blokken: [`Iemand vulde dit adres in om een bericht te krijgen zodra ${DIENST[interesse] ?? DIENST.eenmalig} start${host ? ` voor ${host}` : ''}. Was jij dat, bevestig het dan hieronder.`],
        knop: { tekst: 'Zet me op de lijst', url: `${SITE.url}/wachtlijst/${w.token}` }, kaleLink: true,
        voet: ['Was jij dit niet? Dan hoef je niets te doen. Zonder bevestiging wissen we je adres na een week. Met dezelfde link kun je je ook afmelden.'],
      }),
    });
  } catch (e) {
    console.error('wachtlijstmail:', (e as Error).message);
    await sql`update hackwijzer.wachtlijst set bevestigmails = bevestigmails - 1, bevestigmail_op = null where id = ${w.id}`;
    return { fout: 'We konden je geen mail sturen. Klopt het adres? Probeer het straks opnieuw.', status: 502 };
  }
  return { bevestigen: true };
}

// 'herstel' wordt sinds 27 december 2026 niet meer aangeboden. Laat hem staan voor wie zich eerder aanmeldde.
export const DIENST: Record<string, string> = { eenmalig: 'de volledige check', herstel: 'het herstellen van je website', maandelijks: 'de bewaking' };

export async function getAanmelding(token: string) {
  if (!isToken(token) || !(await metBevestiging())) return null;
  const [w] = await db()`select hostnaam, interesse, bevestigd_op is not null as bevestigd from hackwijzer.wachtlijst where token = ${token}`;
  return (w as { hostnaam: string | null; interesse: string; bevestigd: boolean } | undefined) ?? null;
}

export async function bevestigWachtlijst(token: string) {
  if (!isToken(token) || !(await metBevestiging())) return;
  await db()`update hackwijzer.wachtlijst set bevestigd_op = coalesce(bevestigd_op, now()) where token = ${token}`;
}

/** Iemand bevestigde zijn adres al via de maandelijkse herscan; dan hoeft het hier niet nog eens. */
export async function markeerBevestigd(email: string, host: string) {
  if (!(await metBevestiging())) return;
  await db()`update hackwijzer.wachtlijst set bevestigd_op = coalesce(bevestigd_op, now()) where lower(email) = lower(${email}) and hostnaam = ${host}`;
}

export async function meldAfWachtlijst(token: string) {
  if (!isToken(token) || !(await metBevestiging())) return;
  await db()`delete from hackwijzer.wachtlijst where token = ${token}`;
}

/** De mail kwam niet aan: adres weg. Geeft true als er iets gewist is. */
export async function wisGeweigerd(email: string) {
  if (!(await metBevestiging())) return false;
  return (await db()`delete from hackwijzer.wachtlijst where lower(email) = lower(${email}) and token is not null returning id`).length > 0;
}
