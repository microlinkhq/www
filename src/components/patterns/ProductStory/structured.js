import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../helpers/free-tier'
import { STARTING_PRICE_EUR } from '../../../helpers/pro-plans'

const SITE_URL = 'https://microlink.io'

const PROVIDER = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/about`,
  name: 'Microlink',
  url: SITE_URL
}

const IS_PART_OF = {
  '@type': 'WebSite',
  '@id': SITE_URL,
  url: SITE_URL,
  name: 'Microlink'
}

const OFFERS = {
  '@type': 'Offer',
  price: '0',
  priceCurrency: 'EUR',
  description: `Free API key with ${FREE_PLAN_REQUESTS_PER_DAY} requests per day. Pro plans start at ${STARTING_PRICE_EUR}/month for production workloads.`,
  url: `${SITE_URL}/pricing`
}

export const toFaqQuestions = items =>
  items.map(({ question, text, answer }) => ({
    question,
    answer: answer || text
  }))

const toPlainText = value =>
  value.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-')

const faqEntities = items =>
  items.map(({ question, text }) => ({
    '@type': 'Question',
    name: toPlainText(question),
    acceptedAnswer: { '@type': 'Answer', text: toPlainText(text) }
  }))

export const faqPageStructured = items => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqEntities(items)
})

export const productStructured = ({
  path,
  name,
  description,
  keywords,
  about = [],
  stars,
  starsRepo,
  faqItems = [],
  howTo
}) => {
  const url = `${SITE_URL}${path}`

  const softwareApplication = {
    '@type': 'SoftwareApplication',
    '@id': url,
    name,
    description,
    url,
    applicationCategory: ['DeveloperApplication', 'WebAPI'],
    operatingSystem: 'Web, Platform-Agnostic',
    provider: PROVIDER,
    isPartOf: IS_PART_OF,
    offers: OFFERS,
    keywords,
    about: about.map(({ name: thingName, sameAs }) => ({
      '@type': 'Thing',
      name: thingName,
      sameAs
    }))
  }

  if (stars && starsRepo) {
    softwareApplication.interactionStatistic = {
      '@type': 'InteractionCounter',
      interactionType: { '@type': 'https://schema.org/LikeAction' },
      userInteractionCount: stars,
      interactionService: {
        '@type': 'WebSite',
        name: 'GitHub',
        url: `https://github.com/microlinkhq/${starsRepo}`
      }
    }
  }

  const graph = [softwareApplication]

  if (howTo) {
    graph.push({
      '@type': 'HowTo',
      '@id': `${url}#how`,
      name: howTo.name,
      description: howTo.description,
      step: howTo.steps.map(({ title, description }, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: title,
        text: description
      }))
    })
  }

  if (faqItems.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      mainEntity: faqEntities(faqItems)
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
