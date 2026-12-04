import { describe, expect, test } from 'vitest'

const SOURCES = import.meta.glob('../../../src/**/*.{js,md}', {
  eager: true,
  query: '?raw',
  import: 'default'
})

const LONG_FORM_RULE =
  /data\.markdown\.attr|['"]data\.markdown\.(selector|exclude|toc|images|links)['"]/

const COPY_PASTE_PATHS = [
  '../../../src/components/pages/markdown/lang/config/go.js',
  '../../../src/components/pages/markdown/lang/config/nodejs.js',
  '../../../src/components/pages/markdown/lang/config/php.js',
  '../../../src/components/pages/markdown/lang/config/python.js',
  '../../../src/components/pages/markdown/lang/config/ruby.js',
  '../../../src/components/pages/use-cases/website-to-markdown/blocked-sites.js'
]

const GUIDE =
  '../../../src/content/docs/guides/content-conversion/url-to-markdown.md'

describe('markdown and text query shorthands', () => {
  test.each(COPY_PASTE_PATHS)(
    '%s sends the shorthand, not the data rule',
    path => {
      expect(SOURCES[path]).toBeDefined()
      expect(SOURCES[path]).not.toMatch(LONG_FORM_RULE)
      expect(SOURCES[path]).toMatch(/markdown['"]?\s*(:|=>)\s*\{?['"]?true/)
    }
  )

  test('the guide raw URLs use the shorthand', () => {
    const rawUrls = SOURCES[GUIDE].match(/^https:\/\/api\.microlink\.io\?.*$/gm)
    expect(rawUrls.length).toBeGreaterThan(0)
    for (const url of rawUrls) expect(url).not.toContain('data.markdown')
  })

  test('the guide still shows the data rule form once', () => {
    expect(SOURCES[GUIDE]).toContain('## Name the field with a data rule')
  })

  test.each(['markdown', 'text'])(
    'the %s parameter page is in the sidebar',
    name => {
      expect(
        SOURCES[`../../../src/content/docs/api/parameters/${name}.md`]
      ).toBeDefined()
      const sidebar =
        SOURCES['../../../src/components/patterns/Aside/constants.js']
      expect(sidebar).toContain(`href: '/docs/api/parameters/${name}'`)
    }
  )
})
