import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8')

const CLAIMS = [
  {
    file: 'src/content/docs/api/parameters/insights/lighthouse.md',
    wrong: [
      /rejected with \[EHEADERS\]/,
      /\bauthenticate\b[^.]*nested, they are rejected/,
      /nested, they are rejected with \[EINVALQUERY\]/,
      /`use passiveGathering`/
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
      'Without a key or with the free key, up to 2 copies of the same function run at once per URL.'
    ]
  },
  {
    file: 'src/content/docs/api/parameters/function.md',
    wrong: [
      /\| `ConcurrencyError`/,
      /When a limit is exceeded, the function returns `isFulfilled: false`/
    ],
    right: ['fails the whole request with [ECONCURRENCY]']
  },
  {
    file: 'src/content/docs/guides/function/troubleshooting.md',
    wrong: [/\| `ConcurrencyError`/],
    right: ['the whole request fails with [ECONCURRENCY]']
  },
  {
    file: 'src/content/docs/sdk/methods/function.md',
    wrong: [
      /microlink\.run\(/,
      /`run` is an alias/,
      /^Exceeding a limit returns `isFulfilled: false`/m
    ],
    right: ['fails the whole call with [ECONCURRENCY]']
  },
  {
    file: 'src/content/docs/api/parameters/pdf/format.md',
    wrong: [/Default: <Type children="'A4'"\/>/],
    right: ['Default: <Type children="\'Letter\'"/>']
  },
  {
    file: 'src/content/docs/api/parameters/pdf/scale.md',
    wrong: [/Default: <Type children='0\.6'\/>/],
    right: ["Default: <Type children='0.65'/>"]
  },
  {
    file: 'src/content/docs/api/parameters/pdf/landscape.md',
    wrong: [/Default: <Type children='true'\/>/],
    right: ["Default: <Type children='false'/>"]
  },
  {
    file: 'src/content/docs/sdk/methods/pdf.md',
    wrong: [/\(default: `'A4'`\)/, /\(default: `0\.6`\)/],
    right: ["(default: `'Letter'`)", '(default: `0.65`)']
  },
  {
    file: 'src/components/pages/playwright/shared.js',
    wrong: [/defaults to A4/],
    right: []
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
    wrong: [
      /the functions then resolve immediately with the prefetched content/
    ],
    right: ['holds the content as a string, not a function']
  },
  {
    file: 'src/content/docs/api/basics/endpoint.md',
    wrong: [/mqlCode=\{\{(?![^}]*apiKey)[^}]*headers:/],
    right: ["wait_until: 'domcontentloaded'"]
  },
  {
    file: 'src/content/docs/api/parameters/data.md',
    wrong: [/needs to be defined at least with a CSS selector/],
    right: ['without one it reads the whole page']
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
    wrong: [
      /Fully rendered HTML, captured after JavaScript runs/,
      /fully rendered HTML[^']*captured after JavaScript runs/
    ],
    right: ['skips the browser for a known list of sites']
  },
  {
    file: 'src/content/docs/sdk/getting-started/overview.md',
    wrong: [/the fully rendered HTML, captured after JavaScript runs/],
    right: []
  }
]

const FREE_RATE_LIMIT = 5

describe.each(CLAIMS)('$file', ({ file, wrong, right }) => {
  const source = read(file)

  test.each(wrong.map(pattern => [String(pattern), pattern]))(
    'does not claim %s',
    (_, pattern) => {
      expect(source.match(pattern)?.[0]).toBeUndefined()
    }
  )

  if (right.length > 0) {
    test.each(right)('states %s', fact => {
      expect(source).toContain(fact)
    })
  }
})

test('every sample free-plan rate-limit header matches the free endpoint limit', () => {
  const files = [
    'src/content/docs/api/basics/compression.md',
    'src/content/docs/api/parameters/meta.md'
  ]
  for (const file of files) {
    const source = read(file)
    if (!source.includes('x-pricing-plan: free')) continue
    const limit = Number(source.match(/x-rate-limit-limit: (\d+)/)[1])
    const remaining = Number(source.match(/x-rate-limit-remaining: (\d+)/)[1])
    expect(limit, file).toBe(FREE_RATE_LIMIT)
    expect(remaining, file).toBeLessThan(limit)
  }
})
