import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8')

const TEXT_EXTENSIONS = new Set(['.js', '.md', '.mdx'])

const textFilesUnder = dir =>
  fs
    .readdirSync(dir, { recursive: true })
    .map(file => path.join(dir, file))
    .filter(file => TEXT_EXTENSIONS.has(path.extname(file)))

const PUBLISHED_FILES = [
  ...textFilesUnder('src/content'),
  ...textFilesUnder('src/components'),
  ...textFilesUnder('src/pages')
]

const WRONG_EVERYWHERE = [
  /\bA4\b \(?(?:the default|is the default|by default)|\bdefaults? (?:to )?A4\b|default: `'A4'`|Default: <Type children="'A4'"/i,
  /\b0\.6 (?:as the )?default\b|\b[Dd]efault\b[^.\n\d]{0,20}\b0\.6\b(?!\d)/,
  /\bConcurrencyError\b/,
  /microlink\.run\(/,
  /`run` is an alias/,
  /`use passiveGathering`/,
  /captured after JavaScript runs/i,
  /resolve immediately with (?:the )?(?:prefetched|content already fetched)/,
  /markdown\(\) calls resolve immediately/,
  /rejected with \[EHEADERS\]/,
  /at least with a CSS selector/,
  /determining via `user-agent`|based on client device capabilities/i
]

const CLAIMS = [
  {
    file: 'src/content/docs/api/parameters/insights/lighthouse.md',
    wrong: [
      /\bauthenticate\b[^.]*nested, they are rejected/,
      /nested, they are rejected with \[EINVALQUERY\]/
    ],
    right: [
      'Without one they are rejected with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).',
      'nested, they are ignored.',
      '`usePassiveGathering`'
    ]
  },
  {
    file: 'src/content/docs/api/basics/error-codes.md',
    wrong: [
      /EHEADERS[^#]*Lighthouse `extraHeaders`/,
      /Without an API key, each IP address runs up to 2 requests at the same time, and up to 2 copies of the same function/
    ],
    right: [
      'With the free key, up to 2 copies of the same function run at once per URL.'
    ]
  },
  {
    file: 'src/content/docs/api/parameters/function.md',
    wrong: [
      /When a limit is exceeded, the function returns `isFulfilled: false`/
    ],
    right: ['fails the whole request with [ECONCURRENCY]']
  },
  {
    file: 'src/content/docs/guides/function/troubleshooting.md',
    wrong: [],
    right: [
      'the whole request fails with [ECONCURRENCY]',
      'a third one fails the whole request with HTTP 429'
    ]
  },
  {
    file: 'src/content/docs/sdk/methods/function.md',
    wrong: [/^Exceeding a limit returns `isFulfilled: false`/m],
    right: ['fails the whole call with [ECONCURRENCY]']
  },
  {
    file: 'src/content/docs/api/parameters/pdf/format.md',
    wrong: [],
    right: ['Default: <Type children="\'Letter\'"/>']
  },
  {
    file: 'src/content/docs/api/parameters/pdf/scale.md',
    wrong: [],
    right: ["Default: <Type children='0.65'/>"]
  },
  {
    file: 'src/content/docs/api/parameters/pdf/landscape.md',
    wrong: [/Default: <Type children='true'\/>/],
    right: ["Default: <Type children='false'/>"]
  },
  {
    file: 'src/content/docs/sdk/methods/pdf.md',
    wrong: [],
    right: ["(default: `'Letter'`)", '(default: `0.65`)']
  },
  {
    file: 'src/content/docs/sdk/getting-started/cli.md',
    wrong: [
      /--header '(?!x-api-header-)/i,
      /Headers meant for the API request itself, rather than the target page/
    ],
    right: ["--header 'x-api-header-cookie: auth_token=…'"]
  },
  {
    file: 'src/content/docs/sdk/methods/search/index.md',
    wrong: [],
    right: ['holds the content as a string, not a function']
  },
  {
    file: 'src/components/pages/use-cases/search-api/serp-to-markdown.js',
    wrong: [/await page\.markdown\(\)\\nconst sources/],
    right: [
      'const serp = page.markdown\\nconst sources = page.results.map(result => result.markdown)'
    ]
  },
  {
    file: 'src/content/docs/api/basics/endpoint.md',
    wrong: [/headers:/],
    right: ["wait_until: 'domcontentloaded'"]
  },
  {
    file: 'src/content/docs/api/parameters/data.md',
    wrong: [/; without one it reads the whole page/],
    right: [
      'a top-level rule without one reads the whole page',
      'A nested rule without a `selector` or `selectorAll` reads the element its parent matched'
    ]
  },
  {
    file: 'src/content/docs/sdk/methods/extract/attr.md',
    wrong: [],
    right: [
      'A nested rule without a `selector` or `selectorAll` reads the element its parent matched'
    ]
  },
  {
    file: 'src/content/docs/sdk/methods/extract/index.md',
    wrong: [/^A rule needs at least a query/m],
    right: [
      'A top-level rule needs at least a query',
      'A [nested rule](#nested-rules) without a query reads the element its parent matched'
    ]
  },
  {
    file: 'src/content/docs/api/basics/compression.md',
    wrong: [/x-rate-limit-limit: 25/, /x-rate-limit-remaining: 20/],
    right: ['x-rate-limit-limit: 5', 'x-rate-limit-remaining: 4']
  },
  {
    file: 'src/content/docs/api/parameters/meta.md',
    wrong: [/x-rate-limit-limit: 25/, /x-rate-limit-remaining: 24/],
    right: ['x-rate-limit-limit: 5', 'x-rate-limit-remaining: 4']
  },
  {
    file: 'src/content/docs/sdk/methods/html.md',
    wrong: [],
    right: ['skips the browser for a known list of sites']
  }
]

const FREE_RATE_LIMIT = 5

describe.each(WRONG_EVERYWHERE.map(pattern => [String(pattern), pattern]))(
  'no published page claims %s',
  (_, pattern) => {
    test('across src/content, src/components and src/pages', () => {
      const offenders = PUBLISHED_FILES.filter(file => pattern.test(read(file)))
      expect(offenders).toEqual([])
    })
  }
)

describe.each(CLAIMS)('$file', ({ file, wrong, right }) => {
  const source = read(file)

  if (wrong.length > 0) {
    test.each(wrong.map(pattern => [String(pattern), pattern]))(
      'does not claim %s',
      (_, pattern) => {
        expect(source.match(pattern)?.[0]).toBeUndefined()
      }
    )
  }

  test.each(right)('states %s', fact => {
    expect(source).toContain(fact)
  })
})

test('every sample free-plan response carries the free endpoint rate limit', () => {
  const samples = textFilesUnder('src/content')
    .map(file => ({ file, source: read(file) }))
    .filter(
      ({ source }) =>
        source.includes('x-pricing-plan: free') &&
        source.includes('x-rate-limit-limit:')
    )
  expect(samples.length).toBeGreaterThan(0)
  for (const { file, source } of samples) {
    const limit = Number(source.match(/x-rate-limit-limit: (\d+)/)[1])
    const remaining = Number(source.match(/x-rate-limit-remaining: (\d+)/)[1])
    expect(limit, file).toBe(FREE_RATE_LIMIT)
    expect(remaining, file).toBeLessThan(limit)
  }
})
