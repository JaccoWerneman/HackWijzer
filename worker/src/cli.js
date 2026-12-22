// Handmatig testen: node src/cli.js voorbeeld.nl [--volledig]
// --volledig slaat het eigendomsbewijs over: gebruik dat alleen op je eigen site.
import { runPassiveScan } from './scan.js';
import { runDeepScan } from './diep.js';
import { normalizeHost } from './safety.js';
const host = normalizeHost(process.argv[2]);
const r = await (process.argv.includes('--volledig') ? runDeepScan : runPassiveScan)(host, { onStep: (s) => console.error('·', s) });
console.log(JSON.stringify(r, null, 2));
