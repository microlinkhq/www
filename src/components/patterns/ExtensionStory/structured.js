import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { OFFER_CURRENCY, ORGANIZATION } from 'helpers/schema-org'

const SITE_URL = 'https://microlink.io'

export const extensionStructured = ({
  extension: { fullName, href, storeUrl, unit },
  description,
  details
}) => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${SITE_URL}${href}`,
  name: fullName,
  description,
  url: `${SITE_URL}${href}`,
  installUrl: storeUrl,
  applicationCategory: 'BrowserApplication',
  operatingSystem: 'Chrome',
  browserRequirements: 'Requires Google Chrome 114 or later',
  ...details,
  provider: ORGANIZATION,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: OFFER_CURRENCY,
    description: `Free to install. ${KEYLESS_REQUESTS_PER_DAY} ${unit} per day included, no account required`
  }
})
