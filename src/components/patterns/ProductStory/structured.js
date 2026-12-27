import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../helpers/free-tier'
import {
  DEFAULT_PLAN,
  ENTRY_VOLUME,
  STARTING_PRICE_EUR
} from '../../../helpers/pro-plans'
import {
  OFFER_CURRENCY,
  ORGANIZATION,
  WEBSITE
} from '../../../helpers/schema-org'
import faqStructured from '../Faq/faq-structured'

const SITE_URL = 'https://microlink.io'

const OFFERS = {
  '@type': 'Offer',
  price: '0',
  priceCurrency: OFFER_CURRENCY,
  description: `Free API key with ${FREE_PLAN_REQUESTS_PER_DAY} requests per day. ${DEFAULT_PLAN.name} is ${STARTING_PRICE_EUR} a month for ${ENTRY_VOLUME} requests, with bigger plans for production workloads.`,
  url: `${SITE_URL}/pricing`
}

export const toFaqQuestions = items =>
  items.map(({ question, text, answer }) => ({
    question,
    answer: answer || text
  }))

const microlinkApplication = ({
  name = 'Microlink',
  keywords,
  category,
  path = '',
  price = '0',
  offerUrl
}) => ({
  '@type': 'SoftwareApplication',
  name,
  keywords,
  applicationCategory: ['DeveloperApplication', category],
  url: `${SITE_URL}${path}`,
  offers: {
    '@type': 'Offer',
    price,
    priceCurrency: OFFER_CURRENCY,
    url: offerUrl
  }
})

export const alternativeStructured = ({
  slug,
  name,
  description,
  about,
  webApi,
  faqItems
}) => [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url: `${SITE_URL}/alternative/${slug}`,
    about,
    mainEntity: microlinkApplication(
      webApi
        ? { ...webApi, category: 'WebAPI', offerUrl: `${SITE_URL}/pricing` }
        : { category: 'WebApplication' }
    )
  },
  faqStructured(faqItems)
]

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
    provider: ORGANIZATION,
    isPartOf: WEBSITE,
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
      ...faqStructured(faqItems),
      '@id': `${url}#faq`,
      url
    })
  }

  return { '@context': 'https://schema.org', '@graph': graph }
}
