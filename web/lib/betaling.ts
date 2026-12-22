import 'server-only';
// De enige plek die nog gemaakt moet worden om te kunnen verkopen.
//
// Aansluiten (bijvoorbeeld Mollie):
// 1. Laat startBetaling een betaling aanmaken en geef het betaaladres terug.
// 2. Maak app/api/betaling/route.ts voor de melding van de betaalprovider. Vraag daar de status zelf
//    op bij de provider (vertrouw de melding niet) en roep activeerBestelling(id, kenmerk) aan.
//    Die functie mag vaker met dezelfde betaling worden aangeroepen.
// 3. Verlengen: roep bij elke volgende geslaagde incasso verlengAbonnement(bestellingId, kenmerk) aan.
// 4. Terugbetaald: roep trekBestellingIn(id) aan.
// 5. Stuurt een formulier door naar de betaalpagina, voeg dat domein dan toe aan form-action in next.config.ts.
export type Betaling = { id: string; nummer: number; bedragCent: number; omschrijving: string; terugUrl: string };

export const betalingAangesloten = () => false;

export async function startBetaling(_b: Betaling): Promise<{ url: string } | null> {
  return null;
}
