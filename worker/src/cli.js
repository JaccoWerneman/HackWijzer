// Handmatig testen: node src/cli.js voorbeeld.nl
import { runPassiveScan } from './scan.js';
import { normalizeHost } from './safety.js';
const host = normalizeHost(process.argv[2]);
const r = await runPassiveScan(host, { onStep: (s) => console.error('·', s) });
console.log(JSON.stringify(r, null, 2));
