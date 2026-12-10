export const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://microlink.io/about',
  name: 'Microlink',
  legalName: 'Microlink Labs, S.L.',
  url: 'https://microlink.io/',
  logo: 'https://cdn.microlink.io/logo/logo.png',
  description:
    'Microlink makes a single API that turns any URL into data: screenshots, PDFs, metadata, markdown and link previews, rendered by real browsers for apps and AI agents.',
  foundingDate: '2017',
  email: 'hello@microlink.io',
  taxID: 'B93825263',
  vatID: 'ESB93825263',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Paseo Fotógrafo Verdú, 2, Piso 4, Puerta IZ',
    postalCode: '30002',
    addressLocality: 'Murcia',
    addressCountry: 'ES'
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'hello@microlink.io',
    url: 'https://microlink.io/contact'
  },
  sameAs: [
    'https://github.com/microlinkhq',
    'https://x.com/microlinkhq',
    'https://www.linkedin.com/company/microlinkhq'
  ]
}
