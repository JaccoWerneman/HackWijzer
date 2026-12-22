import 'server-only';
import { verkoopAan } from '@/lib/aanbod';
import { currentSession } from '@/lib/beheer/session';

/** Bestellen kan als de verkoop aanstaat. De beheerder kan de pagina altijd bekijken en testen. */
export async function magBestellen() {
  return verkoopAan() || (await currentSession())?.stap === 'klaar';
}
