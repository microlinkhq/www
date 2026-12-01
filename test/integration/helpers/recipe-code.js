import features from '@microlink/recipes/by-feature'
import providers from '@microlink/recipes/by-provider'
import createClient from 'microlink.io'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { recipeCode } from '../../../src/helpers/recipe-code'

const AsyncFunction = (async () => {}).constructor

const FILE = { url: 'https://example.com/file' }

const DATA = {
  rating: '8',
  results: [{ title: 'Title', description: 'Text', link: 'https://a.com' }],
  registeredCompanyNumber: '1',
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
    .map(name => [name.split('.')[1], 'value'])
  const hasGroupedStats = names.some(name =>
    name.startsWith('data.stats.attr.')
  )
  return {
    status: 'success',
    data: {
      ...Object.fromEntries(fields),
      ...structuredClone(DATA),
      stats: hasGroupedStats ? { ...GROUPED_STATS } : TEXT_STATS
    }
  }
}

const RECIPES = Object.entries({ ...features, ...providers })
const DATA_RECIPES = RECIPES.filter(([, recipe]) => !recipe.code)
const FUNCTION_RECIPES = RECIPES.filter(([, recipe]) => recipe.code)

const runExample = async code => {
  const requests = []
  vi.stubGlobal('fetch', async request => {
    requests.push(new URL(request.url))
    return Response.json(respondTo(request.url))
  })
  const log = vi.fn()
  await new AsyncFunction(
    'createClient',
    'console',
    code.replace("import createClient from 'microlink.io'", '')
  )(createClient, { log })
  return { requests, log }
}

const runRecipe = async recipe => {
  const calls = []
  const mql = async (url, opts) => {
    const apiUrl = createClient().apiUrl(url, opts)
    calls.push(apiUrl)
    return respondTo(apiUrl)
  }
  const run = await new AsyncFunction('mql', `return ${recipe}`)(mql)
  const [example] = recipe.meta.examples
  const result = await (String(recipe).startsWith('opts')
    ? run()
    : run(example))
  return { calls, data: result.status === 'success' ? result.data : result }
}

const paramsOf = url => Object.fromEntries(new URL(url).searchParams)

afterEach(() => vi.unstubAllGlobals())

describe('recipe examples', () => {
  test('cover both kinds of recipe', () => {
    expect(DATA_RECIPES.length).toBeGreaterThan(0)
    expect(FUNCTION_RECIPES.length).toBeGreaterThan(0)
  })

  test.each(DATA_RECIPES)(
    '%s sends and prints what its recipe does',
    async (name, recipe) => {
      const { requests, log } = await runExample(recipeCode(recipe, { name }))
      const { calls, data } = await runRecipe(recipe)

      expect(requests.map(paramsOf)).toEqual(calls.map(paramsOf))
      expect(data).toBeDefined()
      expect(log).toHaveBeenCalledExactlyOnceWith(data)
    }
  )

  test.each(FUNCTION_RECIPES)('%s runs its function', async (name, recipe) => {
    const { requests, log } = await runExample(recipeCode(recipe, { name }))

    expect(requests).toHaveLength(1)
    expect(requests[0].searchParams.get('url')).toBe(recipe.meta.examples[0])
    expect(requests[0].searchParams.has('function')).toBe(true)
    expect(log).toHaveBeenCalledExactlyOnceWith(1)
  })
})
