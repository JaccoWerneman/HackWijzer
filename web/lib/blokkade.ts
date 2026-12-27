import type { ISql, PendingQuery, Row } from 'postgres';

/**
 * Stuk SQL: staat deze website op de lijst met sites die we niet scannen? Een hoofddomein op de lijst geldt ook voor
 * alles eronder, zoals www en shop. host is een waarde of een kolom (sql`w.hostnaam`). Zelfde regel in worker/src/blokkade.js.
 */
export const geblokkeerdSql = (sql: ISql<{}>, host: string | PendingQuery<Row[]>) => sql`exists (select 1 from hackwijzer.blocklist x where '.' || ${host} like '%.' || x.hostnaam)`;
