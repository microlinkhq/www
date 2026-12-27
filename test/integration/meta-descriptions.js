import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { MAX_LENGTH, MIN_LENGTH } from '../utils/meta-description'

const META_DESCRIPTION = /<Meta\b[^>]*?\sdescription='([^']+)'/
const FRONTMATTER_DESCRIPTION = /^description: '(.+)'$/m

const capture = (file, pattern) =>
  fs.readFileSync(path.join(process.cwd(), file), 'utf8').match(pattern)?.[1] ??
  ''

const DESCRIPTIONS = [
  ['/blog', capture('src/pages/blog/index.js', META_DESCRIPTION)],
  ['/formats', capture('src/pages/formats.js', META_DESCRIPTION)],
  ['/featured', capture('src/pages/featured.js', META_DESCRIPTION)],
  ['/enterprise', capture('src/pages/enterprise.js', META_DESCRIPTION)],
  ['/link-preview', capture('src/pages/link-preview.js', META_DESCRIPTION)],
  [
    '/tools/video-downloader',
    capture('src/pages/tools/video-downloader.js', META_DESCRIPTION)
  ],
  [
    '/tools/image-extractor',
    capture('src/pages/tools/image-extractor.js', META_DESCRIPTION)
  ],
  [
    '/tools/email-extractor',
    capture('src/pages/tools/email-extractor.js', META_DESCRIPTION)
  ],
  [
    '/tools/phone-number-extractor',
    capture('src/pages/tools/phone-number-extractor.js', META_DESCRIPTION)
  ],
  [
    '/tools/html-to-image',
    capture('src/pages/tools/html-to-image.js', META_DESCRIPTION)
  ],
  [
    '/tools/tweet-screenshot',
    capture('src/pages/tools/tweet-screenshot.js', META_DESCRIPTION)
  ],
  [
    '/tools/linkedin-post-inspector',
    capture('src/pages/tools/linkedin-post-inspector.js', META_DESCRIPTION)
  ],
  [
    '/docs/guides/embed/custom-previews-with-ai',
    capture(
      'src/content/docs/guides/embed/custom-previews-with-ai.md',
      FRONTMATTER_DESCRIPTION
    )
  ],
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
