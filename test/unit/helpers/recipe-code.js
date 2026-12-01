import { describe, expect, test } from 'vitest'

import { recipeCode } from '../../../src/helpers/recipe-code'

const PAGE = 'https://example.com'

const codeFor = source =>
  recipeCode(
    { toString: () => source, meta: { examples: [PAGE] } },
    { name: 'recipe' }
  )

describe('recipeCode', () => {
  test('rewrites every call and read, and only whole names', () => {
    const source = [
      'const { data } = await mql(a)',
      'const { data } = await mql(b)',
      'mql(c) || mql(d) || xmql(e)',
      'result.data || result.data || result.dataset || xresult.data'
    ].join('\n')

    const expected = [
      'const data = await microlink.metadata(a)',
      'const data = await microlink.metadata(b)',
      'microlink.metadata(c) || microlink.metadata(d) || xmql(e)',
      'result || result || result.dataset || xresult.data'
    ].join('\n')

    expect(codeFor(source)).toContain(expected)
  })

  test.each([
    `opts => mql('${PAGE}', opts)`,
    `({ ...opts }) => mql('${PAGE}', opts)`,
    `async (options = {}) =>\n  mql(\n    '${PAGE}',\n    options\n  )`,
    `function (opts) { return mql('${PAGE}', opts) }`
  ])('passes no URL to a recipe with its own page: %s', source => {
    expect(codeFor(source)).toContain('await recipe()')
  })

  test.each([
    'url => mql(url)',
    'async (url, opts) => mql(url, opts)',
    '(optsUrl, opts) => mql(optsUrl, opts)',
    'function (url, opts) { return mql(url, opts) }'
  ])('passes the URL to a recipe that takes one: %s', source => {
    expect(codeFor(source)).toContain(`await recipe('${PAGE}')`)
  })
})
