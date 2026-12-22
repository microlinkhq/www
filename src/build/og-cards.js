'use strict'

const { readFileSync } = require('node:fs')
const path = require('node:path')
const { uniqBy } = require('lodash')
const { generate: generateOgCards, slug, imagePath } = require('@microlink/og')

const {
  authorsByPathname,
  cardMetadata,
  customerByPathname,
  inlineAvatars,
  withoutTrailingSlash
} = require('../helpers/og-card-metadata')
const { cardKey, reuseRenderedCards } = require('../helpers/og-card-cache')
const { OG_IMAGE_VERSION } = require('../helpers/og-image-version')
const { readPageHtml } = require('./read-page-html')

const OG_CARD_HOST = 'microlink.io'

const manifestPath = () =>
  path.join(process.cwd(), 'node_modules', '.cache', 'og-cards.json')

const OG_CARD_QUERY = `{
  allSitePage { nodes { path } }
  allMdx { nodes { fields { slug } frontmatter { authors } } }
  allAuthorsYaml { nodes { key name avatar } }
}`

// One static PNG per page, served like any other /images asset; `Meta.js`
// points `og:image` at them.
//
// A single failed card only warns: render failures are rare and isolated, so
// only a total failure blocks the deploy.
const generateOgImages = async ({ graphql, reporter }) => {
  const result = await graphql(OG_CARD_QUERY)
  if (result.errors) {
    return reporter.panicOnBuild(
      'OG images: failed to query pages',
      result.errors
    )
  }

  const postAuthors = authorsByPathname({
    posts: result.data.allMdx.nodes.map(node => ({
      slug: node.fields?.slug,
      authorKeys: node.frontmatter?.authors
    })),
    authors: await inlineAvatars(result.data.allAuthorsYaml.nodes, {
      onError: (author, error) =>
        reporter.warn(
          `OG avatar for ${author.name} dropped: ${author.avatar} ${error.message}`
        )
    })
  })

  const customers = customerByPathname({
    readImage: icon => readFileSync(path.join(process.cwd(), 'public', icon)),
    onError: (icon, error) =>
      reporter.warn(`OG customer logo ${icon} dropped: ${error.message}`)
  })

  const ogCardMetadata = pathname => {
    const html = readPageHtml(pathname)
    if (html === undefined) return undefined
    const page = withoutTrailingSlash(pathname)
    return {
      ...cardMetadata({ html, authors: postAuthors.get(page) }),
      customer: customers.get(page)
    }
  }

  const outDir = path.join(process.cwd(), 'public', 'images', 'og')
  const cards = uniqBy(
    result.data.allSitePage.nodes.flatMap(node =>
      imagePath(node.path) ? { pathname: node.path, slug: slug(node.path) } : []
    ),
    'slug'
  ).map(card => ({
    ...card,
    key: cardKey([
      OG_IMAGE_VERSION,
      OG_CARD_HOST,
      card.pathname,
      ogCardMetadata(card.pathname)
    ])
  }))

  let generated
  try {
    generated = await reuseRenderedCards({
      cards,
      outDir,
      manifestPath: manifestPath(),
      render: staleCards =>
        generateOgCards({
          pathnames: staleCards.map(card => card.pathname),
          outDir,
          host: OG_CARD_HOST,
          metadata: ogCardMetadata,
          onError: (pathname, error) =>
            reporter.warn(`OG ${pathname}: ${error.message}`)
        })
    })
  } catch (error) {
    return reporter.panicOnBuild(
      `OG images: generation failed: ${error.message}`
    )
  }

  const expected = cards.length
  const ready = generated.reused + generated.rendered

  if (ready === 0 && expected > 0) {
    return reporter.panicOnBuild('OG images: every card failed to generate')
  }

  if (ready < expected) {
    reporter.warn(
      `OG images: ${expected - ready}/${expected} cards did not ` +
        'generate (see the warnings above).'
    )
  }

  reporter.info(
    `OG images: rendered ${generated.rendered}, reused ${generated.reused}`
  )
}

module.exports = { generateOgImages }
