import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import recipes from '@microlink/recipes'
import features from '@microlink/recipes/by-feature'
import { getDomain } from 'tldts'
import { beforeAll, describe, expect, test } from 'vitest'

import {
  RECIPE_DESCRIPTIONS,
  recipeMetaDescription
} from '../../src/helpers/recipe-description'

const require = createRequire(import.meta.url)
const { createPages } = require(path.join(process.cwd(), 'gatsby-node'))

const MIN_LENGTH = 70
const MAX_LENGTH = 160

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const capture = (file, pattern) => read(file).match(pattern)?.[1]

const META_DESCRIPTION = /<Meta\b[^>]*?\sdescription='([^']+)'/
const FRONTMATTER_DESCRIPTION = /^description: '(.+)'$/m

const PAGE_DESCRIPTIONS = {
  '/blog': capture('src/pages/blog/index.js', META_DESCRIPTION),
  '/formats': capture('src/pages/formats.js', META_DESCRIPTION),
  '/docs/api/parameters/proxy/url': capture(
    'src/content/docs/api/parameters/proxy/url.md',
    FRONTMATTER_DESCRIPTION
  )
}

const recipeKeys = Object.keys(recipes)

const buildRecipePages = async () => {
  const pages = []
  await createPages({
    graphql: async () => ({ data: { allMdx: { edges: [] } } }),
    actions: { createPage: page => pages.push(page) }
  })
  return pages.filter(({ path }) => path.startsWith('/recipes/'))
}

const badLength = entries =>
  entries.filter(
    ([, text]) => !text || text.length < MIN_LENGTH || text.length > MAX_LENGTH
  )

const repeated = entries =>
  entries.filter(
    ([, text], index) => entries.findIndex(entry => entry[1] === text) !== index
  )

let contexts

beforeAll(async () => {
  contexts = (await buildRecipePages()).map(({ context }) => context)
})

describe('recipe pages', () => {
  test('cover every recipe in the package', () => {
    expect(recipeKeys.length).toBeGreaterThan(0)
    expect(contexts.map(({ key }) => key)).toEqual(recipeKeys)
  })

  test('keep the visible description', () => {
    expect(contexts.map(({ key, description }) => [key, description])).toEqual(
      recipeKeys.map(key => [
        key,
        Object.hasOwn(features, key)
          ? recipes[key].meta.description
          : `Interact with ${getDomain(recipes[key].meta.examples[0])}`
      ])
    )
  })

  test('use the search description written for each recipe', () => {
    const written = contexts.filter(({ key }) => RECIPE_DESCRIPTIONS[key])
    expect(
      written.map(({ key, metaDescription }) => [key, metaDescription])
    ).toEqual(written.map(({ key }) => [key, RECIPE_DESCRIPTIONS[key]]))
  })

  test('use the package description when it is long enough', () => {
    const { metaDescription } = contexts.find(({ key }) => key === 'youtubeDl')
    expect(metaDescription).toBe(recipes.youtubeDl.meta.description)
  })

  test('name the site of a new provider recipe', async () => {
    recipes.newProvider = recipes.amazon
    try {
      const pages = await buildRecipePages()
      const { context } = pages.find(
        ({ path }) => path === '/recipes/new-provider'
      )
      expect(context.metaDescription).toBe(
        'Amazon recipe for amazon.com. JavaScript code for the Microlink SDK, with an example URL.'
      )
    } finally {
      delete recipes.newProvider
    }
  })

  test('give every recipe a valid search description without its own entry', () => {
    const fallbacks = contexts.map(context => [
      context.key,
      recipeMetaDescription({
        ...recipes[context.key].meta,
        key: `new-${context.key}`,
        domain: context.domain,
        isProvider: context.isProvider
      })
    ])
    expect(fallbacks).toHaveLength(recipeKeys.length)
    expect(badLength(fallbacks)).toEqual([])
    expect(repeated(fallbacks)).toEqual([])
  })

  test('have no search description for a recipe that does not exist', () => {
    expect(
      Object.keys(RECIPE_DESCRIPTIONS).filter(key => !recipeKeys.includes(key))
    ).toEqual([])
  })
})

describe('search descriptions', () => {
  const entries = () => [
    ...Object.entries(PAGE_DESCRIPTIONS),
    ...contexts.map(({ slug, metaDescription }) => [
      `/recipes/${slug}`,
      metaDescription
    ])
  ]

  test('have between 70 and 160 characters', () => {
    expect(badLength(entries())).toEqual([])
  })

  test('are unique', () => {
    expect(repeated(entries())).toEqual([])
  })

  test('have no em dash', () => {
    expect(entries().filter(([, text]) => text?.includes('—'))).toEqual([])
  })
})
