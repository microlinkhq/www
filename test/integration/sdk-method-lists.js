import { readFileSync, readdirSync } from 'node:fs'
import createClient from 'microlink.io'
import { describe, expect, test } from 'vitest'

import { sdkCall } from '../../src/helpers/mql-code.js'

const METHOD_DOCS = 'src/content/docs/sdk/methods'

const METHODS = readdirSync(METHOD_DOCS)
  .map(entry => entry.replace(/\.md$/, ''))
  .sort()

const METHOD_LISTS = {
  'src/components/pages/sdk/shared.js': /^ {8}title: '(\w+)',$/gm,
  'src/components/patterns/Aside/constants.js':
    /href: '\/docs\/sdk\/methods\/(\w+)\/'/g,
  'src/content/docs/sdk/getting-started/overview.md':
    /^- \[\w+\]\(\/docs\/sdk\/methods\/(\w+)\):/gm
}

describe('every documented SDK method is listed', () => {
  test('the method docs are found', () => {
    expect(METHODS).toContain('metadata')
  })

  test.each(Object.entries(METHOD_LISTS))('%s', (file, listed) => {
    const names = Array.from(
      readFileSync(file, 'utf8').matchAll(listed),
      ([, name]) => name
    )
    expect(names.sort()).toEqual(METHODS)
  })
})

test('the SDK this site runs in the editor and the terminal has every documented method', () => {
  const client = createClient()
  expect(
    METHODS.filter(method => typeof client[method] !== 'function')
  ).toEqual([])
})

const GENERATOR = 'src/helpers/mql-code.js'

const PRODUCTS_WITH_THEIR_OWN_BRANCH = [
  ...new Set(
    Array.from(
      readFileSync(GENERATOR, 'utf8').matchAll(
        /^ {2}if \((?:typeof )?rest\.(\w+)(?:\)| === | && )/gm
      ),
      ([, name]) => name
    )
  )
]

const METHOD_VALUES = {
  brand: true,
  network: 'https://example.com/api/*',
  sitemap: true
}

const PRODUCT_VALUES = {
  data: { title: { selector: 'h1' } },
  function: '() => 1'
}

describe('the SDK snippet keeps every product asked for', () => {
  test('the product branches are found', () => {
    expect(PRODUCTS_WITH_THEIR_OWN_BRANCH).toContain('screenshot')
  })

  test.each(
    PRODUCTS_WITH_THEIR_OWN_BRANCH.flatMap(product =>
      Object.keys(METHOD_VALUES).map(method => [method, product])
    )
  )(
    '%s does not take over a request that also asks for %s',
    (method, product) => {
      const snippet = sdkCall('https://example.com', {
        meta: false,
        [method]: METHOD_VALUES[method],
        [product]: PRODUCT_VALUES[product] ?? true
      })
      expect(snippet).not.toContain(`microlink.${method}(`)
      expect(snippet).toMatch(/microlink\.(metadata|function)\(/)
    }
  )
})
