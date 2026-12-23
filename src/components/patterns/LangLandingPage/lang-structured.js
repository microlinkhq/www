const SITE_URL = 'https://microlink.io'
const SCHEMA_CONTEXT = 'https://schema.org'

const AUTHOR = {
  '@type': 'Organization',
  name: 'Microlink',
  url: SITE_URL
}

const PUBLISHER = {
  ...AUTHOR,
  logo: {
    '@type': 'ImageObject',
    url: 'https://cdn.microlink.io/logo/logo.png'
  }
}

const WEBSITE = {
  '@type': 'WebSite',
  '@id': SITE_URL,
  url: SITE_URL,
  name: 'Microlink'
}

const techArticle = ({ productUrl, pageUrl, apiName, image, article }) => ({
  '@context': SCHEMA_CONTEXT,
  '@type': 'TechArticle',
  '@id': `${pageUrl}#article`,
  headline: article.headline,
  name: article.headline,
  description: article.description,
  url: pageUrl,
  ...(image && { image }),
  inLanguage: 'en',
  proficiencyLevel: 'Beginner',
  dependencies: article.dependencies,
  keywords: article.keywords,
  author: AUTHOR,
  publisher: PUBLISHER,
  isPartOf: WEBSITE,
  about: {
    '@type': 'SoftwareApplication',
    name: `Microlink ${apiName}`,
    url: productUrl,
    applicationCategory: ['DeveloperApplication', 'WebAPI']
  },
  mainEntityOfPage: pageUrl
})

const breadcrumbList = ({ productUrl, pageUrl, apiName, label }) => ({
  '@context': SCHEMA_CONTEXT,
  '@type': 'BreadcrumbList',
  '@id': `${pageUrl}#breadcrumb`,
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Microlink', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: apiName, item: productUrl },
    { '@type': 'ListItem', position: 3, name: label, item: pageUrl }
  ]
})

const howToGuide = ({ pageUrl, label, howTo }) => {
  const [firstStep, ...nextSteps] = howTo.steps.map(
    ({ name, text }, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name,
      text
    })
  )

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'HowTo',
    '@id': `${pageUrl}#howto`,
    name: howTo.name,
    description: howTo.description,
    tool: [
      { '@type': 'HowToTool', name: label },
      { '@type': 'HowToTool', name: howTo.client }
    ],
    step: [{ ...firstStep, url: `${pageUrl}#quickstart` }, ...nextSteps]
  }
}

export const langStructured = ({
  language: { lang, label },
  path,
  apiName,
  image,
  article,
  howTo
}) => {
  const productUrl = `${SITE_URL}${path}`
  const pageUrl = `${productUrl}/${lang}`

  return [
    techArticle({ productUrl, pageUrl, apiName, image, article }),
    breadcrumbList({ productUrl, pageUrl, apiName, label }),
    howToGuide({ pageUrl, label, howTo })
  ]
}
