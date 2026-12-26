import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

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
