// Centrale gegevens van de site. Pas hier mailadres en naam aan.
export const SITE = {
  naam: 'Hackwijzer',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://hackwijzer.nl',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'info@hackwijzer.nl',
  eigenaar: process.env.NEXT_PUBLIC_EIGENAAR || 'Jacco Werneman',
  kvk: process.env.NEXT_PUBLIC_KVK || '',
  slogan: 'Zie in één minuut hoe veilig je site is.',
  omschrijving: 'Vul je website in en zie direct hoe veilig hij is. Hackwijzer geeft je gratis een score van A t/m F in helder Nederlands, zonder vakjargon.',
  bijgewerkt: '19 december 2026',
};
