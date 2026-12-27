// Centrale gegevens van de site. Pas hier mailadres en naam aan.
export const SITE = {
  naam: 'Hackwijzer',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://hackwijzer.nl',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'info@hackwijzer.nl',
  eigenaar: process.env.NEXT_PUBLIC_EIGENAAR || 'Jacco',
  kvk: process.env.NEXT_PUBLIC_KVK || '',
  slogan: 'Zie in één minuut hoe veilig je site is.',
  omschrijving: 'Vul je website in en zie direct hoe veilig hij is. Hackwijzer geeft je gratis een score van A t/m F in helder Nederlands, zonder vakjargon.',
};

/** Datum onder de juridische pagina's. Pas ook de datum van die pagina in app/sitemap.ts aan. */
export const BIJGEWERKT = { privacy: '27 december 2026', voorwaarden: '27 december 2026' };
