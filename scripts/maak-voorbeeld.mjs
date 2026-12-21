import { CATALOG, GROUPS } from '../worker/src/catalog.js';
import { grade } from '../worker/src/grade.js';
const keys = [
  ['cert.ok', 'Geldig tot 14 maart 2027, uitgegeven door Let\'s Encrypt'], ['tls.ok'], ['redirect.geen'], ['hsts.ok'], ['www.ok', 'www.bakkerijvoorbeeld.nl stuurt door naar bakkerijvoorbeeld.nl.'],
  ['header.csp.ok'], ['header.frame.ok'], ['header.xcto.ok'], ['header.referrer.ok'], ['header.permissions.ok'], ['cookies.ok'],
  ['software.verouderd', 'WordPress 6.2 (er zijn nieuwere versies met beveiligingsupdates)'], ['inhoud.ok'],
  ['mail.spf.ok'], ['mail.dmarc'], ['dns.dnssec.ok'], ['dns.caa'], ['securitytxt'],
];
const findings = keys.map(([sleutel, detail = null]) => { const c = CATALOG[sleutel]; return {
  sleutel, detail, groep: c.groep, groep_titel: GROUPS[c.groep], ok: !!c.ok, ernst: c.ok ? 'ok' : c.ernst,
  titel: c.titel, uitleg: c.uitleg || null, oplossing: c.oplossing || null, aftrek: c.aftrek || 0, plafond: c.plafond || null }; });
const { punten, cijfer } = grade(findings);
const scan = { id: 'voorbeeld', hostnaam: 'bakkerijvoorbeeld.nl', status: 'klaar', huidige_stap: null, cijfer, punten, fout: null,
  klaar_op: '2026-12-21T09:30:00.000Z', voor_jou: 0, vorige: null,
  resultaat: { findings, meta: { gescand_op: '2026-12-21T09:30:00.000Z' } } };
console.log(`// Vast voorbeeldrapport voor /voorbeeld. Gemaakt uit worker/src/catalog.js (teksten) en grade.js (cijfer).
// Pas je de catalogus aan? Maak dit bestand dan opnieuw (zie scripts/maak-voorbeeld.mjs).
import type { Scan } from '@/app/rapport/[id]/Report';

export const VOORBEELD_SCAN: Scan = ${JSON.stringify(scan, null, 2)};`);
