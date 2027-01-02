// Laat node de code van de site draaien zonder Next: "@/..." opzoeken en de Next-onderdelen vervangen die hier niets doen.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WEB = fileURLToPath(new URL('..', import.meta.url));
const nep = (code) => ({ url: `data:text/javascript,${encodeURIComponent(code)}`, shortCircuit: true });
const NEP = {
  'server-only': '',
  'next/headers': 'export const cookies = async () => ({ get() {}, set() {}, delete() {} }); export const headers = async () => new Headers();',
  'next/cache': 'export const revalidatePath = () => {};',
  'next/server': 'export const after = (f) => typeof f === "function" ? f() : f; export const NextRequest = Request; export const NextResponse = Response;',
  'next/navigation': 'export const redirect = (u) => { throw new Error("REDIRECT " + u); }; export const notFound = () => { throw new Error("404"); };',
};

registerHooks({
  resolve(naam, context, volgende) {
    if (naam in NEP) return nep(NEP[naam]);
    const eigen = context.parentURL?.startsWith(pathToFileURL(WEB).href) && !context.parentURL.includes('node_modules');
    const pad = naam.startsWith('@/') ? WEB + naam.slice(2) : eigen && naam.startsWith('.') ? fileURLToPath(new URL(naam, context.parentURL)) : null;
    const er = pad && ['', '.ts', '.js'].map((e) => pad + e).find((p) => /\.\w+$/.test(p) && existsSync(p));
    if (!er) return volgende(naam, context);
    return { url: pathToFileURL(er).href, shortCircuit: true, format: er.endsWith('.ts') ? 'module-typescript' : 'module' };
  },
});
