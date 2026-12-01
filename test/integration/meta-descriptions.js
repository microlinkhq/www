import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const MIN_LENGTH = 70
const MAX_LENGTH = 160

const META_DESCRIPTION = /<Meta\b[^>]*?\sdescription='([^']+)'/
const FRONTMATTER_DESCRIPTION = /^description: '(.+)'$/m

const capture = (file, pattern) =>
  fs.readFileSync(path.join(process.cwd(), file), 'utf8').match(pattern)?.[1] ??
  ''

const DESCRIPTIONS = [
  ['/blog', capture('src/pages/blog/index.js', META_DESCRIPTION)],
  ['/formats', capture('src/pages/formats.js', META_DESCRIPTION)],
  [
    '/docs/api/parameters/proxy/url',
    capture(
      'src/content/docs/api/parameters/proxy/url.md',
      FRONTMATTER_DESCRIPTION
    )
  ]
]

describe('search descriptions', () => {
  test.each(DESCRIPTIONS)(
    '%s has between 70 and 160 characters',
    (page, description) => {
      expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
      expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
    }
  )

  test.each(DESCRIPTIONS)('%s has no em dash', (page, description) => {
    expect(description).not.toContain('—')
  })

  test('are unique', () => {
    const descriptions = DESCRIPTIONS.map(([, description]) => description)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})
