import { describe, expect, test } from 'vitest'

const SOURCES = import.meta.glob('../../../src/**/*.{js,md}', {
  eager: true,
  query: '?raw',
  import: 'default'
})

const MARKDOWN_DOC =
  '../../../src/content/docs/api/parameters/markdown/index.md'

const LONG_FORM_RULE =
  /data\.markdown\.attr|['"]data\.markdown\.(selectorAll|selector|exclude|toc|images|links|chunk)['"]/

const optionNames = doc => {
  const table = doc.split('## Options')[1].split('\n## ')[0]
  return [
    ...table.matchAll(
      /^\| \[([^\]]+)\]\(\/docs\/api\/parameters\/markdown\/\1\)/gm
    )
  ].map(match => match[1])
}

const namesOption = (source, option) =>
  new RegExp(`(?<![A-Za-z])${option}(?![A-Za-z])`).test(source)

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

  test('the long-form ban lists every markdown option', () => {
    const options = optionNames(SOURCES[MARKDOWN_DOC])
    expect(options.length).toBeGreaterThan(0)
    for (const option of options) {
      expect(`"data.markdown.${option}"`).toMatch(LONG_FORM_RULE)
    }
    expect('data.markdown.attr').toMatch(LONG_FORM_RULE)
  })

  test('every markdown option has its own page', () => {
    for (const option of optionNames(SOURCES[MARKDOWN_DOC])) {
      expect(
        SOURCES[
          `../../../src/content/docs/api/parameters/markdown/${option}.md`
        ]
      ).toBeDefined()
    }
  })

  test('the guide names every markdown option', () => {
    const options = optionNames(SOURCES[MARKDOWN_DOC])
    for (const option of options) {
      expect(namesOption(SOURCES[GUIDE], option)).toBe(true)
    }
    const trim = SOURCES[GUIDE].split('## Trim the Markdown')[1].split(
      '\n## '
    )[0]
    expect(namesOption(trim, 'selectorAll')).toBe(true)
  })

  test.each([
    ['markdown', 'markdown/index.md'],
    ['text', 'text.md']
  ])('the %s parameter page is in the sidebar', (name, file) => {
    expect(
      SOURCES[`../../../src/content/docs/api/parameters/${file}`]
    ).toBeDefined()
    const sidebar =
      SOURCES['../../../src/components/patterns/Aside/constants.js']
    expect(sidebar).toContain(`href: '/docs/api/parameters/${name}'`)
  })
})
