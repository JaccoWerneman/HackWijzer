// Telt wat we van gratis diensten gebruiken, stopt op tijd en waarschuwt de beheerder bij 90%.
import { mailAan, stuurMail, verbruikMail } from './mail.js';

// Dezelfde grenzen staan in web/lib/verbruik.ts; een test controleert dat ze gelijk zijn.
export const GRENZEN = {
  google: 40_000, // per maand, onze eigen grens. Google rekent pas vanaf 100.000.
  mailDag: 100, // Resend gratis, per dag in UTC
  mailMaand: 3_000, // Resend gratis
  databaseMb: 500, // Supabase gratis
};
const WAARSCHUW_BIJ = 0.9;
const BEHEER_MAIL = process.env.BEHEER_MAIL || 'info@hackwijzer.nl';

export async function tel(sql, dienst) {
  await sql`insert into hackwijzer.verbruik as v (dienst, aantal) values (${dienst}, 1)
    on conflict (dag, dienst) do update set aantal = v.aantal + 1`;
}

/**
 * Mag er nog een vraag naar Google? Telt hem dan meteen mee. De stand staat in de database, dus een herstart
 * van de worker begint niet opnieuw. Lukt tellen niet, dan geeft dit een fout en gaat er niets naar Google.
 */
export async function reserveerGoogle(sql, grens = GRENZEN.google) {
  const rijen = await sql`insert into hackwijzer.verbruik as v (dienst, aantal)
    select 'google', 1 where (select coalesce(sum(aantal), 0) from hackwijzer.verbruik
      where dienst = 'google' and dag >= date_trunc('month', now() at time zone 'UTC')::date) < ${grens}
    on conflict (dag, dienst) do update set aantal = v.aantal + 1 returning 1`;
  return rijen.length > 0;
}

export async function stand(sql) {
  const [r] = await sql`select
      coalesce(sum(aantal) filter (where dienst = 'google'), 0)::int as google,
      coalesce(sum(aantal) filter (where dienst = 'mail' and dag = (now() at time zone 'UTC')::date), 0)::int as mail_dag,
      coalesce(sum(aantal) filter (where dienst = 'mail'), 0)::int as mail_maand,
      round(pg_database_size(current_database()) / 1048576.0)::int as mb,
      to_char(now() at time zone 'UTC', 'YYYY-MM-DD') as vandaag
    from hackwijzer.verbruik where dag >= date_trunc('month', now() at time zone 'UTC')::date`;
  const maand = r.vandaag.slice(0, 7);
  return [
    { wat: 'google', periode: maand, aantal: r.google, grens: GRENZEN.google },
    { wat: 'mailDag', periode: r.vandaag, aantal: r.mail_dag, grens: GRENZEN.mailDag },
    { wat: 'mailMaand', periode: maand, aantal: r.mail_maand, grens: GRENZEN.mailMaand },
    { wat: 'databaseMb', periode: maand, aantal: r.mb, grens: GRENZEN.databaseMb },
  ];
}

/** Eén mail per grens per periode bij 90%, en voor Google nog één als hij op pauze gaat. */
export async function waarschuwVerbruik(sql, stuur = stuurMail, aan = mailAan(), meters = null) {
  if (!aan) return;
  for (const m of meters ?? await stand(sql)) {
    const deel = m.aantal / m.grens;
    if (deel < WAARSCHUW_BIJ) continue;
    const vol = m.wat === 'google' && deel >= 1;
    const sleutel = `${m.wat}:${m.periode}:${vol ? 100 : 90}`;
    const nieuw = await sql`insert into hackwijzer.verbruik_meldingen (sleutel) values (${sleutel}) on conflict do nothing returning 1`;
    if (!nieuw.length) continue;
    try { await stuur({ aan: BEHEER_MAIL, ...verbruikMail({ ...m, vol }) }); } catch (e) {
      console.error('verbruik:', e.message);
      await sql`delete from hackwijzer.verbruik_meldingen where sleutel = ${sleutel}`;
    }
  }
}
