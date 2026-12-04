import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

const application = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': TOOL_URL,
  name: TOOL_NAME,
  description:
    'Paste the link to a post on X and download a PNG of the real post, in light or dark mode.',
  url: TOOL_URL,
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Web, Platform-Agnostic',
  keywords:
    'tweet screenshot, tweet to image, twitter screenshot generator, twitter post screenshot, tweet screenshot generator, tweet to image converter, tweet to png',
  provider: {
    '@type': 'Organization',
    name: 'Microlink',
    url: 'https://microlink.io'
  },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    description: 'Free online tool with no login required.',
    priceValidUntil: '2028-12-31'
  }
}

const howTo = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  '@id': `${TOOL_URL}#how-it-works`,
  name: 'How to turn a tweet into an image',
  step: STEPS.map(({ name, text }, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name,
    text,
    url: `${TOOL_URL}#how-it-works`
  }))
}

const faqPage = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${TOOL_URL}#faq`,
  url: TOOL_URL,
  mainEntity: FAQ_ITEMS.map(({ question, text }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text }
  }))
}

export const STRUCTURED_DATA = [application, howTo, faqPage]
