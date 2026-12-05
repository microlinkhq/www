import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

const application = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': TOOL_URL,
  name: TOOL_NAME,
  description:
    'Convert HTML and CSS to PNG or JPG in a real Chrome browser. Open Graph templates, live preview and an image URL that renders on demand. Free, no login.',
  url: TOOL_URL,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Web, Platform-Agnostic',
  keywords:
    'html to image, html to png, html to jpg, css to image, html to image converter, convert html to image, html to image api, dynamic og image, og image generator, open graph image generator, open graph image size',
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
  name: 'How to convert HTML to an image',
  step: STEPS.map(({ title, description }, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    name: title,
    text: description,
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
