import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

const application = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': TOOL_URL,
  name: TOOL_NAME,
  description:
    'Paste a link to a post or web page and download its video as the original file, usually MP4.',
  url: TOOL_URL,
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Web, Platform-Agnostic',
  keywords:
    'video downloader, online video downloader, download video from link, download video from url, mp4 downloader, twitter video downloader, x video downloader, facebook video downloader, instagram video downloader, instagram reels downloader, tiktok video downloader, youtube video downloader',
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
  name: 'How to download a video from a link',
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
