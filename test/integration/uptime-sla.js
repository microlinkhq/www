import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { UPTIME_SLA } from '../../src/helpers/pro-plans'

const SCREENSHOTMACHINE = 'src/components/pages/screenshotmachine/shared.js'
const SERPAPI = 'src/components/pages/serpapi/shared.js'

const COMPETITOR_CLAIMS = {
  'src/components/pages/docraptor/shared.js': [
    'DocRaptor lists SOC\\u00a02, HIPAA and GDPR compliance and a 99.99% uptime\\u00a0guarantee'
  ],
  [SCREENSHOTMACHINE]: [
    "'Cookies plus language and user\\u2011agent controls',\n      '99.99% uptime SLA'",
    'Screenshot\\u00a0Machine advertises 99.99% uptime'
  ],
  [SERPAPI]: [
    "serpapi: '99.95%'",
    'SerpApi publishes SOC 2 Type II, SOC 3 and ISO 27001 certification, a 99.95% uptime SLA'
  ],
  'src/content/blog/best-screenshot-apis.md': [
    'served from its 14-day cache are not billed, and the Pro plan includes a 99.99% uptime SLA'
  ]
}
const UPTIME_FIGURE =
  /(?<![\d.])(?:9\d\.\d+(?!\d|\.\d|px)|(?:100|\d{1,2}(?:\.\d+)?)(?=%|\s?percent\b))/g
const ESCAPED_SPACE = /\\u00a0|&nbsp;/g
const SLA_LITERAL = UPTIME_SLA.replace('.', '\\.')
const TYPED_VALUE = new RegExp(
  `^\\s*${SLA_LITERAL}%?\\s*$|['"\`]${SLA_LITERAL}%?['"\`]|\\bvalue[=:]\\s*\\{?\\s*${SLA_LITERAL}`,
  'm'
)
const UPTIME_WORDS = /\bSLA\b|\buptime\b/i
const CONTEXT_CHARS = 120

const withoutCompetitorClaims = (file, source) =>
  (COMPETITOR_CLAIMS[file] ?? []).reduce(
    (rest, claim) => rest.replace(claim, ''),
    source
  )

const offFiguresOf = (file, source) => {
  const own = withoutCompetitorClaims(file, source).replace(ESCAPED_SPACE, ' ')
  return Array.from(own.matchAll(UPTIME_FIGURE), ({ 0: figure, index }) => ({
    figure,
    context: own.slice(
      Math.max(0, index - CONTEXT_CHARS),
      index + CONTEXT_CHARS
    )
  }))
    .filter(
      ({ figure, context }) =>
        figure !== UPTIME_SLA && UPTIME_WORDS.test(context)
    )
    .map(({ figure }) => `${file}: ${figure}`)
}

const sources = globSync('src/**/*.{js,json,md}', {
  exclude: ['src/components/pages/editor/monaco-dts.js']
})

test('every typed Microlink uptime figure matches the plan promise', () => {
  expect(
    sources.flatMap(file => offFiguresOf(file, readFileSync(file, 'utf8')))
  ).toEqual([])
})

test.each(Object.entries(COMPETITOR_CLAIMS))(
  '%s still makes the competitor claims it is excused for',
  (file, claims) => {
    const source = readFileSync(file, 'utf8')
    for (const claim of claims) expect(source).toContain(claim)
  }
)

test.each([
  ['a whole percentage', SERPAPI, 'Microlink has a 99% uptime SLA', '99'],
  ['a total promise', SERPAPI, 'Microlink: 100% uptime', '100'],
  ['a spelled out unit', SERPAPI, 'uptime of 99 percent', '99'],
  ['a promise below ninety', SERPAPI, 'Microlink has an 85% uptime SLA', '85'],
  [
    'a word glued to an escaped space',
    SERPAPI,
    'Microlink commits to 99.99%\\u00a0uptime',
    '99.99'
  ],
  [
    'a competitor card fact moved onto a Microlink card',
    SCREENSHOTMACHINE,
    "'No rate limit on paid plans',\n      '99.99% uptime SLA'",
    '99.99'
  ],
  [
    'figures swapped between Microlink and a competitor',
    SCREENSHOTMACHINE,
    'Microlink commits to 99.99% uptime. Screenshot\\u00a0Machine advertises 99.9% uptime',
    '99.99'
  ]
])('rejects %s', (_, file, source, figure) => {
  expect(offFiguresOf(file, source)).toEqual([`${file}: ${figure}`])
})

test('no stat tile or plan table types the uptime figure', () => {
  expect(
    sources.filter(
      file =>
        file.endsWith('.js') && TYPED_VALUE.test(readFileSync(file, 'utf8'))
    )
  ).toEqual(['src/helpers/pro-plans.js'])
})
