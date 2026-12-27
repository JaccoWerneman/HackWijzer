// Alles wat de html van een vreemde website leest, draait in een aparte draad. Loopt zo'n pagina vast, dan stoppen
// we alleen die draad en gaan de andere scans, de bewaking en het levensteken gewoon door.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { UserError } from './safety.js';

// Pas laden in de draad zelf, zodat dit bestand overal te gebruiken is.
const TAKEN = {
  gratis: async (host, onStep) => (await import('./scan.js')).runPassiveScan(host, { onStep }),
  diep: async ({ host, vorige }, onStep) => (await import('./diep.js')).runDeepScan(host, { onStep, vorige }),
  bewijs: async ({ host, code }) => (await import('./bewijs.js')).controleerBewijs(host, code),
  sporen: async (host) => (await import('./hackalarm.js')).leesSporen(host),
  versie: async ({ host, onderdeel }) => (await import('./versie.js')).versieNu(host, onderdeel),
};

if (!isMainThread) {
  parentPort?.on('message', async ({ taak, invoer }) => {
    try {
      const uit = await TAKEN[taak](invoer, (stap) => parentPort.postMessage({ stap }));
      parentPort.postMessage({ uit });
    } catch (e) {
      parentPort.postMessage({ fout: String(e?.message || e), gebruiker: e instanceof UserError });
    }
  });
}

// Draden die klaar zijn, gebruiken we opnieuw: dat scheelt opstarten, en ze onthouden de lijsten met bekende lekken.
const vrij = [];
const MAX_VRIJ = 2;
const nieuweDraad = () => new Worker(new URL(import.meta.url), { resourceLimits: { maxOldGenerationSizeMb: 160 } });

/** Voert een taak uit in een draad. Na maxMs, of als signal afgaat, stopt de draad echt. */
export function inDraad(taak, invoer, { maxMs, onStep = () => {}, signal, maak = nieuweDraad } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Error('Afgebroken.'));
    const w = vrij.pop() ?? maak();
    w.ref();
    const klaar = (fn, waarde, stoppen) => {
      clearTimeout(klok);
      signal?.removeEventListener('abort', afbreken);
      // Per soort: removeAllListeners() zonder naam haalt ook iets van Node zelf weg, en dan hoort de draad niets meer.
      for (const soort of ['message', 'error', 'exit']) w.removeAllListeners(soort);
      if (stoppen || vrij.length >= MAX_VRIJ) {
        w.on('error', () => {}); // te laat om nog iets te betekenen
        w.terminate();
      } else {
        // Valt een wachtende draad om, dan halen we hem weg; de volgende taak krijgt een nieuwe.
        const weg = () => { const i = vrij.indexOf(w); if (i >= 0) vrij.splice(i, 1); };
        w.on('error', weg);
        w.on('exit', weg);
        w.unref();
        vrij.push(w);
      }
      fn(waarde);
    };
    const afbreken = () => klaar(reject, new Error('Afgebroken.'), true);
    const klok = setTimeout(() => klaar(reject, new Error('De scan duurde te lang.'), true), maxMs);
    signal?.addEventListener('abort', afbreken);
    w.on('message', (m) => {
      if ('stap' in m) return onStep(m.stap);
      if ('fout' in m) return klaar(reject, m.gebruiker ? new UserError(m.fout) : new Error(m.fout));
      klaar(resolve, m.uit);
    });
    w.on('error', (e) => klaar(reject, e, true));
    w.on('exit', () => klaar(reject, new Error('De scan stopte onverwacht.'), true));
    w.postMessage({ taak, invoer });
  });
}
