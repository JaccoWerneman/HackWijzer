'use server';

import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { normalizeHost } from '@/lib/host';
import { maakWorkerWakker } from '@/lib/klant/winkel';
import {
  adminSecret, decrypt, DUMMY_HASH, hashPassword, newBackupCodes, normalizeBackupCode,
  newToken, safeEqual, sha256, verifyPassword, verifyTotp,
} from '@/lib/beheer/crypto';
import {
  anyAdmin, audit, clientInfo, completeSession, currentSession, endSession,
  codeWasGoed, magCodeProberen, requireAdmin, startSession, FULL_HOURS,
} from '@/lib/beheer/session';
import { geefPogingTerug, neemPoging } from '@/lib/rem';

export type FormState = { error?: string; ok?: string; codes?: string[]; email?: string; link?: string } | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_TE_VAAK = 'Te veel codes geprobeerd. Wacht een kwartier. Werkt het dan nog niet, gebruik dan een reservecode.';
const TE_VAAK = 'Te veel pogingen. Wacht een kwartier en probeer het dan opnieuw.';

function str(fd: FormData, k: string) {
  return String(fd.get(k) ?? '').trim();
}

function checkNewPassword(pw: string, pw2: string): string | null {
  if (pw.length < 12) return 'Kies een wachtwoord van minstens 12 tekens.';
  if (pw.length > 200) return 'Dit wachtwoord is te lang.';
  if (pw !== pw2) return 'De twee wachtwoorden zijn niet hetzelfde.';
  return null;
}

/* ---------- Eerste keer instellen ---------- */

export async function setupAction(_: FormState, fd: FormData): Promise<FormState> {
  const secret = adminSecret();
  if (!secret) return { error: 'Beheer is nog niet ingeschakeld op de server (ADMIN_SECRET ontbreekt).' };
  if (await anyAdmin()) return { error: 'Er is al een beheerder. Log gewoon in.' };

  const { ipHash } = await clientInfo();
  const p = await neemPoging([{ sleutel: `setup:${ipHash}`, max: 5, minuten: 15 }]);
  if (p.vol !== null) return { error: TE_VAAK };

  if (!safeEqual(str(fd, 'setupcode'), secret)) {
    return { error: 'Deze instelcode klopt niet.', email: str(fd, 'email') };
  }
  await geefPogingTerug(p.ids);
  const email = str(fd, 'email').toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: 'Vul een geldig e-mailadres in.', email };
  const pw = String(fd.get('wachtwoord') ?? '');
  const bad = checkNewPassword(pw, String(fd.get('wachtwoord2') ?? ''));
  if (bad) return { error: bad, email };

  const sql = db();
  const [b] = await sql`insert into hackwijzer.beheerders (email, wachtwoord_hash)
    select ${email}, ${await hashPassword(pw)}
    where not exists (select 1 from hackwijzer.beheerders) returning id`;
  if (!b) return { error: 'Er is al een beheerder. Log gewoon in.' };
  await audit(email, 'beheer.aangemaakt', email);
  await startSession(b.id);
  redirect('/admin');
}

/* ---------- Inloggen: stap 1, wachtwoord ---------- */

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  // Afgekapt, want het adres komt in het logboek en een robot kan er een heel boek in plakken.
  const email = str(fd, 'email').toLowerCase().slice(0, 254);
  const pw = String(fd.get('wachtwoord') ?? '').slice(0, 201);
  const { ipHash } = await clientInfo();
  const ipKey = `ip:${ipHash}`;
  // Per adres én aansluiting, zodat een vreemde de beheerder niet kan buitensluiten. Van alle aansluitingen samen geldt een ruimere grens.
  const adres = `mail:${sha256(email)}`;
  const mailKey = `${adres}:${ipHash}`;
  // Tellen vóór het nakijken, zodat veel wachtwoorden tegelijk proberen niet helpt.
  const p = await neemPoging([{ sleutel: ipKey, max: 10, minuten: 15 }, { sleutel: mailKey, max: 5, minuten: 15 }, { sleutel: adres, max: 40, minuten: 15 }]);
  if (p.vol !== null) return { error: TE_VAAK, email };

  const [b] = await db()`select id, wachtwoord_hash from hackwijzer.beheerders where email = ${email}`;
  const ok = await verifyPassword(pw, b?.wachtwoord_hash ?? DUMMY_HASH);
  if (!b || !ok) {
    await audit(email || 'onbekend', 'beheer.inloggen_mislukt', null);
    return { error: 'E-mailadres of wachtwoord klopt niet.', email };
  }
  await geefPogingTerug(p.ids);
  await startSession(b.id);
  redirect('/admin');
}

/* ---------- Inloggen: stap 2, code uit de app of reservecode ---------- */

export async function codeAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await currentSession();
  if (!s || s.stap !== 'wachtwoord' || !s.beheerder.totp_aan) redirect('/admin');
  const sql = db();
  if (s.foute_codes >= 5) {
    await endSession();
    await audit(s.beheerder.email, 'beheer.code_te_vaak_fout', null);
    return { error: 'Te vaak een verkeerde code. Log opnieuw in.' };
  }

  const input = str(fd, 'code');
  const [b] = await sql`select totp_geheim, totp_laatste_stap from hackwijzer.beheerders where id = ${s.beheerder.id}`;
  let ok = false;
  let via = 'app';

  if (/^\d[\d\s]{5,7}$/.test(input)) {
    if (!(await magCodeProberen(s.beheerder.id))) {
      await audit(s.beheerder.email, 'beheer.code_te_vaak_fout', null);
      return { error: CODE_TE_VAAK };
    }
    const step = verifyTotp(decrypt(b.totp_geheim), input, Number(b.totp_laatste_stap));
    if (step !== null) {
      const upd = await sql`update hackwijzer.beheerders set totp_laatste_stap = ${step}
        where id = ${s.beheerder.id} and totp_laatste_stap < ${step} returning id`;
      ok = upd.length > 0;
    }
  } else if (normalizeBackupCode(input).length === 10) {
    const used = await sql`update hackwijzer.beheer_reservecodes set gebruikt_op = now()
      where beheerder_id = ${s.beheerder.id} and code_hash = ${sha256(normalizeBackupCode(input))} and gebruikt_op is null
      returning id`;
    ok = used.length > 0;
    via = 'reservecode';
  }

  if (!ok) {
    await sql`update hackwijzer.beheer_sessies set foute_codes = foute_codes + 1 where id = ${s.id}`;
    return { error: 'Deze code klopt niet. Kijk of de tijd op je telefoon goed staat en probeer de nieuwste code.' };
  }
  await codeWasGoed(s.beheerder.id);
  await completeSession(s.id);
  await sql`update hackwijzer.beheerders set laatst_ingelogd_op = now() where id = ${s.beheerder.id}`;
  await audit(s.beheerder.email, via === 'app' ? 'beheer.ingelogd' : 'beheer.ingelogd_met_reservecode', null);
  redirect('/admin');
}

/* ---------- Authenticator-app koppelen (eerste keer) ---------- */

async function freshBackupCodes(beheerderId: string) {
  const sql = db();
  const codes = newBackupCodes();
  await sql`delete from hackwijzer.beheer_reservecodes where beheerder_id = ${beheerderId}`;
  for (const c of codes) {
    await sql`insert into hackwijzer.beheer_reservecodes (beheerder_id, code_hash) values (${beheerderId}, ${sha256(normalizeBackupCode(c))})`;
  }
  return codes;
}

export async function confirmTotpAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await currentSession();
  if (!s || s.stap !== 'wachtwoord' || s.beheerder.totp_aan) redirect('/admin');
  const sql = db();
  if (s.foute_codes >= 8) {
    await endSession();
    return { error: 'Te vaak een verkeerde code. Log opnieuw in.' };
  }
  const [b] = await sql`select totp_geheim from hackwijzer.beheerders where id = ${s.beheerder.id}`;
  if (!b?.totp_geheim) redirect('/admin');
  const step = verifyTotp(decrypt(b.totp_geheim), str(fd, 'code'));
  if (step === null) {
    await sql`update hackwijzer.beheer_sessies set foute_codes = foute_codes + 1 where id = ${s.id}`;
    return { error: 'Deze code klopt niet. Kijk of de tijd op je telefoon goed staat en probeer de nieuwste code.' };
  }
  await sql`update hackwijzer.beheerders set totp_aan = true, totp_laatste_stap = ${step}, laatst_ingelogd_op = now()
    where id = ${s.beheerder.id}`;
  const codes = await freshBackupCodes(s.beheerder.id);
  // Sessie is nu volledig. Het koekje blijft hetzelfde zodat de reservecodes in beeld blijven.
  await sql`update hackwijzer.beheer_sessies set stap = 'klaar', laatst_gezien_op = now(),
    verloopt_op = now() + make_interval(hours => ${FULL_HOURS}) where id = ${s.id}`;
  await audit(s.beheerder.email, 'beheer.tweestaps_aan', null);
  return { codes };
}

export async function logoutAction() {
  const s = await currentSession();
  if (s) await audit(s.beheerder.email, 'beheer.uitgelogd', null);
  await endSession();
  redirect('/admin');
}

/* ---------- Scans ---------- */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function cancelScanAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (!UUID_RE.test(id)) return;
  const r = await db()`update hackwijzer.scans set status = 'geannuleerd', klaar_op = now()
    where id = ${id} and status in ('wacht', 'bezig') returning hostnaam`;
  if (r.length) await audit(s.beheerder.email, 'beheer.scan_geannuleerd', r[0].hostnaam);
  revalidatePath('/admin');
}

export async function deleteScanAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (!UUID_RE.test(id)) return;
  const r = await db()`delete from hackwijzer.scans where id = ${id} returning hostnaam`;
  if (r.length) await audit(s.beheerder.email, 'beheer.scan_verwijderd', r[0].hostnaam);
  revalidatePath('/admin');
}

export async function retryScanAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (!UUID_RE.test(id)) return;
  const r = await db()`update hackwijzer.scans set status = 'wacht', pogingen = 0, fout = null, huidige_stap = null,
      gestart_op = null, klaar_op = null, worker_id = null
    where id = ${id} and status = 'mislukt' returning hostnaam`;
  if (r.length) {
    await audit(s.beheerder.email, 'beheer.scan_opnieuw', r[0].hostnaam);
    after(maakWorkerWakker);
  }
  revalidatePath('/admin');
}

/* ---------- Blokkeerlijst ---------- */

export async function addBlockAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const { host, error } = normalizeHost(str(fd, 'hostnaam'));
  if (!host) return { error };
  const bare = host.replace(/^www\./, '');
  const reden = str(fd, 'reden').slice(0, 300) || null;
  await db()`insert into hackwijzer.blocklist (hostnaam, reden) values (${bare}, ${reden})
    on conflict (hostnaam) do update set reden = excluded.reden`;
  await audit(s.beheerder.email, 'beheer.blokkade_toegevoegd', bare);
  revalidatePath('/admin');
  return { ok: `${bare} wordt niet meer gescand.` };
}

export async function removeBlockAction(fd: FormData) {
  const s = await requireAdmin();
  const host = str(fd, 'hostnaam');
  const r = await db()`delete from hackwijzer.blocklist where hostnaam = ${host} returning hostnaam`;
  if (r.length) await audit(s.beheerder.email, 'beheer.blokkade_verwijderd', host);
  revalidatePath('/admin');
}

/* ---------- Beveiliging ---------- */

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const sql = db();
  const p = await neemPoging([{ sleutel: `pw:${s.beheerder.id}`, max: 5, minuten: 15 }]);
  if (p.vol !== null) return { error: TE_VAAK };
  const [b] = await sql`select wachtwoord_hash from hackwijzer.beheerders where id = ${s.beheerder.id}`;
  if (!(await verifyPassword(String(fd.get('huidig') ?? ''), b.wachtwoord_hash))) {
    return { error: 'Je huidige wachtwoord klopt niet.' };
  }
  await geefPogingTerug(p.ids);
  const pw = String(fd.get('nieuw') ?? '');
  const bad = checkNewPassword(pw, String(fd.get('nieuw2') ?? ''));
  if (bad) return { error: bad };
  await sql`update hackwijzer.beheerders set wachtwoord_hash = ${await hashPassword(pw)} where id = ${s.beheerder.id}`;
  const weg = await sql`delete from hackwijzer.beheer_sessies where beheerder_id = ${s.beheerder.id} and id <> ${s.id} returning id`;
  await audit(s.beheerder.email, 'beheer.wachtwoord_gewijzigd', null);
  revalidatePath('/admin');
  return { ok: weg.length ? `Wachtwoord gewijzigd. ${weg.length} andere ${weg.length === 1 ? 'sessie is' : 'sessies zijn'} uitgelogd.` : 'Wachtwoord gewijzigd.' };
}

export async function newCodesAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const sql = db();
  const [b] = await sql`select totp_geheim, totp_laatste_stap from hackwijzer.beheerders where id = ${s.beheerder.id}`;
  if (!(await magCodeProberen(s.beheerder.id))) return { error: CODE_TE_VAAK };
  const step = verifyTotp(decrypt(b.totp_geheim), str(fd, 'code'), Number(b.totp_laatste_stap));
  if (step === null) return { error: 'Deze code klopt niet. Gebruik de nieuwste code uit je app.' };
  await codeWasGoed(s.beheerder.id);
  await sql`update hackwijzer.beheerders set totp_laatste_stap = ${step} where id = ${s.beheerder.id}`;
  const codes = await freshBackupCodes(s.beheerder.id);
  await audit(s.beheerder.email, 'beheer.reservecodes_vernieuwd', null);
  return { codes };
}

export async function endOtherSessionAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (id === 'alle') {
    await db()`delete from hackwijzer.beheer_sessies where beheerder_id = ${s.beheerder.id} and id <> ${s.id}`;
    await audit(s.beheerder.email, 'beheer.overal_uitgelogd', null);
  } else if (UUID_RE.test(id) && id !== s.id) {
    await db()`delete from hackwijzer.beheer_sessies where beheerder_id = ${s.beheerder.id} and id = ${id}`;
    await audit(s.beheerder.email, 'beheer.sessie_beeindigd', null);
  }
  revalidatePath('/admin');
}

/* ---------- Extra beheerders: uitnodigen, aanmelden, verwijderen ---------- */

const UITNODIGING_UREN = 72;

export async function inviteAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireAdmin();
  const sql = db();
  const [b] = await sql`select totp_geheim, totp_laatste_stap from hackwijzer.beheerders where id = ${s.beheerder.id}`;
  if (!(await magCodeProberen(s.beheerder.id))) return { error: CODE_TE_VAAK };
  const step = verifyTotp(decrypt(b.totp_geheim), str(fd, 'code'), Number(b.totp_laatste_stap));
  if (step === null) return { error: 'Deze code klopt niet. Gebruik de nieuwste code uit je app.' };
  await codeWasGoed(s.beheerder.id);
  await sql`update hackwijzer.beheerders set totp_laatste_stap = ${step} where id = ${s.beheerder.id}`;
  const naam = str(fd, 'naam').slice(0, 80) || null;
  const token = newToken();
  await sql`insert into hackwijzer.beheer_uitnodigingen (token_hash, naam, gemaakt_door, verloopt_op)
    values (${sha256(token)}, ${naam}, ${s.beheerder.id}, now() + make_interval(hours => ${UITNODIGING_UREN}))`;
  await audit(s.beheerder.email, 'beheer.uitnodiging_gemaakt', naam);
  revalidatePath('/admin');
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://hackwijzer.nl').replace(/\/$/, '');
  return { link: `${base}/admin?uitnodiging=${token}` };
}

export async function revokeInviteAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (!UUID_RE.test(id)) return;
  const r = await db()`delete from hackwijzer.beheer_uitnodigingen where id = ${id} and gebruikt_op is null returning naam`;
  if (r.length) await audit(s.beheerder.email, 'beheer.uitnodiging_ingetrokken', r[0].naam);
  revalidatePath('/admin');
}

export async function acceptInviteAction(_: FormState, fd: FormData): Promise<FormState> {
  const { ipHash } = await clientInfo();
  const token = str(fd, 'token');
  const email = str(fd, 'email').toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: 'Vul een geldig e-mailadres in.', email };
  const pw = String(fd.get('wachtwoord') ?? '');
  const bad = checkNewPassword(pw, String(fd.get('wachtwoord2') ?? ''));
  if (bad) return { error: bad, email };

  if ((await neemPoging([{ sleutel: `uitnodiging:${ipHash}`, max: 10, minuten: 15 }])).vol) return { error: TE_VAAK, email };
  const sql = db();
  const hash = await hashPassword(pw);
  const result = await sql.begin(async (tx) => {
    const [inv] = await tx`update hackwijzer.beheer_uitnodigingen set gebruikt_op = now()
      where token_hash = ${sha256(token)} and gebruikt_op is null and verloopt_op > now() returning id`;
    if (!inv) return { fout: 'verlopen' as const };
    const [bestaat] = await tx`select 1 from hackwijzer.beheerders where email = ${email}`;
    // Een fout draait alles terug, zodat de uitnodiging daarna nog werkt met een ander adres.
    if (bestaat) throw new Error('bestaat');
    const [b] = await tx`insert into hackwijzer.beheerders (email, wachtwoord_hash) values (${email}, ${hash}) returning id`;
    await tx`update hackwijzer.beheer_uitnodigingen set beheerder_id = ${b.id} where id = ${inv.id}`;
    return { id: b.id as string };
  }).catch(() => ({ fout: 'bestaat' as const }));

  if ('fout' in result) {
    if (result.fout === 'verlopen') {
      return { error: 'Deze uitnodiging is verlopen of al gebruikt. Vraag om een nieuwe link.' };
    }
    return { error: 'Er is al een beheerder met dit e-mailadres.', email };
  }
  await audit(email, 'beheer.uitnodiging_gebruikt', email);
  await startSession(result.id);
  redirect('/admin');
}

export async function removeAdminAction(fd: FormData) {
  const s = await requireAdmin();
  const id = str(fd, 'id');
  if (!UUID_RE.test(id) || id === s.beheerder.id) return;
  const r = await db()`delete from hackwijzer.beheerders where id = ${id} returning email`;
  if (r.length) await audit(s.beheerder.email, 'beheer.beheerder_verwijderd', r[0].email);
  revalidatePath('/admin');
}
