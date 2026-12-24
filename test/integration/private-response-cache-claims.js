import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8')

const filesUnder = (dir, extension) =>
  fs
    .readdirSync(dir, { recursive: true })
    .map(file => path.join(dir, file))
    .filter(file => path.extname(file) === extension)

const MARKDOWN_FILES = filesUnder('src/content/docs', '.md')

const SOURCE_FILES = [
  ...filesUnder('src/components', '.js'),
  ...filesUnder('src/pages', '.js')
]

const MARKDOWN_SNIPPET = /^```\w+[^\n]*\n([\s\S]*?)^```/gm
const TEMPLATE_SNIPPET = /(?:sdk: |sdkExample\()`((?:\\.|[^`\\])*)`/g
const STRING_SNIPPET = /code: "((?:\\.|[^"\\])*)"/g

const MQL_CODE_SNIPPET = /mqlCode=\{\{([\s\S]*?)\}\}\s*\/>/g

const FORWARDS_A_CREDENTIAL =
  /x-api-header-(?:cookie|authorization)['"]?\s*:(?!\s*['"]?consent=)/i
const FORWARDS_A_CREDENTIAL_FROM_MQL_CODE =
  /(?<![\w-])(?:x-api-header-)?(?:cookie|authorization)['"]?\s*:/i
const MENTIONS_CREDENTIAL_FORWARDING =
  /x-api-header-(?:cookie|authorization|\*)/i

const snippetsOf = (file, patterns) =>
  patterns
    .flatMap(pattern => [...read(file).matchAll(pattern)])
    .map(([, code]) => ({ file, code }))

const credentialSnippets = [
  ...[
    ...MARKDOWN_FILES.flatMap(file => snippetsOf(file, [MARKDOWN_SNIPPET])),
    ...SOURCE_FILES.flatMap(file =>
      snippetsOf(file, [TEMPLATE_SNIPPET, STRING_SNIPPET])
    )
  ].filter(({ code }) => FORWARDS_A_CREDENTIAL.test(code)),
  ...MARKDOWN_FILES.flatMap(file =>
    snippetsOf(file, [MQL_CODE_SNIPPET])
  ).filter(({ code }) => FORWARDS_A_CREDENTIAL_FROM_MQL_CODE.test(code))
]

const WRONG_EVERYWHERE = [
  /they will be not publicly exposed/,
  /forwarded session is never shared between requests/,
  /session can never leak into another request/,
  /session never meets another/,
  /from one render are never visible to another/,
  /one request can never observe or affect another/,
  /leak a session into the next document/,
  /there is no session to leak/,
  /response is cached separately/,
  /such as an? user id/,
  /cacheKey with the user id/,
  /cacheKey(?:: \\?`|=)(?:user|tenant)-/
]

const CACHE_SECTION =
  '/docs/guides/common/private-pages#give-each-user-a-separate-cache-entry'

const PAGES_LINKING_TO_THE_CACHE_SECTION = [
  'src/content/docs/api/basics/cache.md',
  'src/content/docs/api/parameters/cacheKey.md',
  'src/content/docs/api/parameters/headers.md',
  'src/content/docs/guides/common/caching.md',
  'src/content/docs/guides/data-extraction/private-pages.md',
  'src/content/docs/guides/embed/private-pages-and-proxy.md',
  'src/content/docs/guides/insights/troubleshooting.md',
  'src/content/docs/guides/metadata/private-pages.md',
  'src/content/docs/guides/metadata/troubleshooting.md',
  'src/content/docs/guides/pdf/private-pages.md',
  'src/content/docs/guides/screenshot/private-pages.md',
  'src/content/docs/sdk/getting-started/cli.md',
  'src/content/docs/sdk/getting-started/options.md',
  'src/content/docs/sdk/methods/pdf.md',
  'src/components/pages/headers/shared.js',
  'src/components/pages/isolation/shared.js',
  'src/components/pages/use-cases/scraping/behind-login.js',
  'src/components/pages/use-cases/website-screenshot/behind-login.js',
  'src/components/pages/use-cases/website-to-pdf/batch-generation.js',
  'src/components/pages/use-cases/website-to-pdf/invoices-and-receipts.js'
]

test('finds the snippets that forward a credential', () => {
  const files = new Set(credentialSnippets.map(({ file }) => file))
  expect(files.size).toBeGreaterThanOrEqual(15)
})

test('every snippet that forwards a credential sets a cacheKey', () => {
  const offenders = credentialSnippets
    .filter(({ code }) => !code.includes('cacheKey'))
    .map(({ file, code }) => `${file}\n${code}`)
  expect(offenders).toEqual([])
})

test('every page that mentions forwarding a credential mentions cacheKey', () => {
  const offenders = [...MARKDOWN_FILES, ...SOURCE_FILES].filter(file => {
    const text = read(file)
    return (
      MENTIONS_CREDENTIAL_FORWARDING.test(text) && !text.includes('cacheKey')
    )
  })
  expect(offenders).toEqual([])
})

describe.each(WRONG_EVERYWHERE.map(pattern => [String(pattern), pattern]))(
  'no published page says %s',
  (_, pattern) => {
    test('across the docs, components and pages', () => {
      const offenders = [...MARKDOWN_FILES, ...SOURCE_FILES].filter(file =>
        pattern.test(read(file))
      )
      expect(offenders).toEqual([])
    })
  }
)

test.each(PAGES_LINKING_TO_THE_CACHE_SECTION)(
  '%s links to how private responses are cached',
  file => {
    expect(read(file)).toContain(CACHE_SECTION)
  }
)

describe('the private pages guide', () => {
  const guide = read('src/content/docs/guides/common/private-pages.md')

  test.each([
    '## Give each user a separate cache entry',
    'Forwarded `x-api-header-*` values are not part of the URL',
    '.update(userId.toString())',
    'hard to guess',
    '`cacheKey` needs an API key, the free one included',
    'Anyone with the link can open it'
  ])('states %s', fact => {
    expect(guide).toContain(fact)
  })
})
