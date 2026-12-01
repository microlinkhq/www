import recipes from '@microlink/recipes'
import createClient from 'microlink.io'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { recipeCode } from '../../../src/helpers/recipe-code'

const AsyncFunction = (async () => {}).constructor

const SDK_IMPORT = "import createClient from 'microlink.io'\n"

const RESPONSE_ONLY_KEYS = [
  'status',
  'data',
  'statusCode',
  'redirects',
  'headers',
  'response'
]

const OPTIONS_ONLY_RECIPES = ['hackerNews']

const FILE = { url: 'https://example.com/file' }

const DATA = {
  rating: '8',
  results: [
    { title: 'Title', description: 'Text', link: 'https://a.com' },
    { title: '', description: 'Text', link: 'https://b.com' }
  ],
  registeredCompanyNumber: '1<br>',
  updatedAt: 'firm details today',
  screenshot: FILE,
  pdf: FILE,
  iframe: { html: '<iframe></iframe>', scripts: [] },
  insights: { lighthouse: {}, technologies: [] },
  function: { isFulfilled: true, value: 1 }
}

const TEXT_STATS = '1 Followers, 2 Following, 3 Posts - See photos'
const GROUPED_STATS = { tweets: '1 Tweets', followers: '2', following: '3' }

const respondTo = url => {
  const names = [...new URL(url).searchParams.keys()]
  const fields = names
    .filter(name => name.startsWith('data.'))
    .map(name => [name.split('.')[1], ' value '])
  const hasGroupedStats = names.some(name =>
    name.startsWith('data.stats.attr.')
  )
  return {
    status: 'success',
    data: {
      ...Object.fromEntries(fields),
      ...DATA,
      stats: hasGroupedStats ? GROUPED_STATS : TEXT_STATS
    }
  }
}

const RECIPES = Object.entries(recipes)
const DATA_RECIPES = RECIPES.filter(([, recipe]) => !recipe.code)
const FUNCTION_RECIPES = RECIPES.filter(([, recipe]) => recipe.code)

const recordRequests = async run => {
  const requests = []
  vi.stubGlobal('fetch', async ({ url }) => {
    requests.push(url)
    return Response.json(respondTo(url))
  })
  return { output: await run(), requests }
}

const rejectResponseKeys = data =>
  new Proxy(data, {
    get: (target, key) => {
      if (RESPONSE_ONLY_KEYS.includes(key) && !(key in target)) {
        throw new TypeError(`metadata() returns the data, without "${key}"`)
      }
      return target[key]
    }
  })

const createStrictClient = () => {
  const client = createClient()
  return {
    ...client,
    metadata: async (...args) =>
      rejectResponseKeys(await client.metadata(...args))
  }
}

const runExample = async code => {
  expect(code.startsWith(SDK_IMPORT)).toBe(true)
  const log = vi.fn()
  await new AsyncFunction(
    'createClient',
    'console',
    `'use strict'\n${code.slice(SDK_IMPORT.length)}`
  )(createStrictClient, { log })
  expect(log).toHaveBeenCalledOnce()
  return log.mock.calls[0]
}

const runRecipe = async (name, recipe) => {
  const [example] = recipe.meta.examples
  const result = await (OPTIONS_ONLY_RECIPES.includes(name)
    ? recipe()
    : recipe(example))
  if (recipe.code) return [result.value]
  return [result?.response ? result.data : result]
}

afterEach(() => vi.unstubAllGlobals())

describe('recipe examples', () => {
  test('cover both kinds of recipe', () => {
    expect(DATA_RECIPES.length).toBeGreaterThan(0)
    expect(FUNCTION_RECIPES.length).toBeGreaterThan(0)
  })

  test.each(RECIPES)(
    '%s sends and prints what its recipe does',
    async (name, recipe) => {
      const code = recipeCode(recipe, { name })
      const example = await recordRequests(() => runExample(code))
      const original = await recordRequests(() => runRecipe(name, recipe))

      expect(example).toStrictEqual(original)
      expect(example.output).not.toEqual([undefined])
      expect(example.requests).toHaveLength(1)

      const { searchParams } = new URL(example.requests[0])
      expect(searchParams.get('url')).toContain(recipe.meta.examples[0])
      expect(searchParams.has('0')).toBe(false)
    }
  )
})
