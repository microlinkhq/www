import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../../src/helpers/mql-code.js'

const SOURCES = import.meta.glob('../../../src/**/*.{js,md}', {
  eager: true,
  query: '?raw',
  import: 'default'
})

const MARKDOWN_DOC =
  '../../../src/content/docs/api/parameters/markdown/index.md'

const LONG_FORM_RULE =
  /data\.markdown\.attr|['"]data\.markdown\.(selectorAll|selector|exclude|toc|images|links|chunk)['"]/

const MARKDOWN_OPTION_PAGE =
  /^\.\.\/\.\.\/\.\.\/src\/content\/docs\/api\/parameters\/markdown\/(?!index\.md$)(.+)\.md$/

const MARKDOWN_OPTIONS = Object.keys(SOURCES)
  .map(path => path.match(MARKDOWN_OPTION_PAGE)?.[1])
  .filter(Boolean)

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

const SHARED_COPY_PATHS = Object.keys(SOURCES).filter(path =>
  /\/(pages\/markdown\/lang\/landing|patterns\/LangLandingPage\/[^/]+)\.js$/.test(
    path
  )
)

const GUIDE =
  '../../../src/content/docs/guides/content-conversion/url-to-markdown.md'

describe('markdown and text query shorthands', () => {
  test.each([...COPY_PASTE_PATHS, ...SHARED_COPY_PATHS])(
    '%s never shows the data rule',
    path => {
      expect(SOURCES[path]).toBeDefined()
      expect(SOURCES[path]).not.toMatch(LONG_FORM_RULE)
    }
  )

  test('the shared copy of the markdown language pages is scanned', () => {
    expect(SHARED_COPY_PATHS).toEqual(
      expect.arrayContaining([
        '../../../src/components/pages/markdown/lang/landing.js',
        '../../../src/components/patterns/LangLandingPage/lang-landing.js',
        '../../../src/components/patterns/LangLandingPage/lang-structured.js',
        '../../../src/components/patterns/LangLandingPage/free-key.js'
      ])
    )
  })

  test.each(COPY_PASTE_PATHS)('%s sends the shorthand', path => {
    expect(SOURCES[path]).toMatch(/markdown['"]?\s*(:|=>)\s*\{?['"]?true/)
  })

  test('the guide raw URLs use the shorthand', () => {
    const rawUrls = SOURCES[GUIDE].match(/^https:\/\/api\.microlink\.io\?.*$/gm)
    expect(rawUrls.length).toBeGreaterThan(0)
    for (const url of rawUrls) expect(url).not.toContain('data.markdown')
  })

  test('the guide still shows the data rule form once', () => {
    expect(SOURCES[GUIDE]).toContain('## Name the field with a data rule')
  })

  test('the long-form ban lists every markdown option', () => {
    expect(MARKDOWN_OPTIONS.length).toBeGreaterThan(0)
    for (const option of MARKDOWN_OPTIONS) {
      expect(`"data.markdown.${option}"`).toMatch(LONG_FORM_RULE)
    }
    expect('data.markdown.attr').toMatch(LONG_FORM_RULE)
  })

  test('the markdown page links every option page', () => {
    expect(MARKDOWN_OPTIONS.length).toBeGreaterThan(0)
    for (const option of MARKDOWN_OPTIONS) {
      expect(SOURCES[MARKDOWN_DOC]).toContain(
        `[${option}](/docs/api/parameters/markdown/${option})`
      )
    }
  })

  test('the SDK and CLI tabs send every markdown option to the markdown method', () => {
    const SAMPLE_VALUE = {
      selector: 'main',
      selectorAll: 'h2',
      exclude: ['nav'],
      toc: false,
      images: false,
      links: false,
      chunk: true
    }
    expect(Object.keys(SAMPLE_VALUE).sort()).toEqual(
      [...MARKDOWN_OPTIONS].sort()
    )
    for (const option of MARKDOWN_OPTIONS) {
      const { JavaScript, CLI } = mqlCode('https://example.com', {
        markdown: { [option]: SAMPLE_VALUE[option] },
        meta: false
      })
      expect(JavaScript).toContain('microlink.markdown(')
      expect(CLI).toMatch(/^microlink markdown /)
    }
  })

  test('the guide names every markdown option', () => {
    for (const option of MARKDOWN_OPTIONS) {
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
