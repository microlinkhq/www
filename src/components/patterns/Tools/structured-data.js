import { OFFER_CURRENCY } from '../../../helpers/schema-org'

const CONTEXT = 'https://schema.org'

const PROVIDER = {
  '@type': 'Organization',
  name: 'Microlink',
  url: 'https://microlink.io'
}

const FREE_TOOL_OFFER = {
  '@type': 'Offer',
  price: '0',
  priceCurrency: OFFER_CURRENCY,
  description: 'Free online tool with no login required.',
  priceValidUntil: '2028-12-31'
}

export const toolStructuredData = ({
  name,
  url,
  description,
  category,
  keywords,
  howTo,
  faqItems
}) => [
  {
    '@context': CONTEXT,
    '@type': 'SoftwareApplication',
    '@id': url,
    name,
    description,
    url,
    applicationCategory: category,
    operatingSystem: 'Web, Platform-Agnostic',
    keywords,
    provider: PROVIDER,
    offers: FREE_TOOL_OFFER
  },
  {
    '@context': CONTEXT,
    '@type': 'HowTo',
    '@id': `${url}#how-it-works`,
    name: howTo.name,
    step: howTo.steps.map(({ name, text }, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name,
      text,
      url: `${url}#how-it-works`
    }))
  },
  {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    mainEntity: faqItems.map(({ question, text }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text }
    }))
  }
]
