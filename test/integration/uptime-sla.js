import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { UPTIME_SLA } from '../../src/helpers/pro-plans'

const COMPETITOR_CLAIMS = [
  'src/components/pages/docraptor/shared.js: 99.99',
  'src/components/pages/screenshotmachine/shared.js: 99.99',
  'src/components/pages/screenshotmachine/shared.js: 99.99',
  'src/components/pages/serpapi/shared.js: 99.95',
  'src/components/pages/serpapi/shared.js: 99.95',
  'src/content/blog/best-screenshot-apis.md: 99.99'
]
const UPTIME_FIGURE = /(?<![\d.])9\d\.\d+(?!\d|\.\d|px)/g
const SLA_LITERAL = UPTIME_SLA.replace('.', '\\.')
const TYPED_VALUE = new RegExp(
  `^\\s*${SLA_LITERAL}%?\\s*$|['"\`]${SLA_LITERAL}%?['"\`]|\\bvalue[=:]\\s*\\{?\\s*${SLA_LITERAL}`,
  'm'
)
const UPTIME_WORDS = /\bSLA\b|\buptime\b/i
const CONTEXT_CHARS = 120

const uptimeFiguresOf = file => {
  const source = readFileSync(file, 'utf8')
  return Array.from(source.matchAll(UPTIME_FIGURE), ({ 0: figure, index }) => ({
    file,
    figure,
    context: source.slice(
      Math.max(0, index - CONTEXT_CHARS),
      index + CONTEXT_CHARS
    )
  })).filter(({ context }) => UPTIME_WORDS.test(context))
}

const sources = globSync('src/**/*.{js,json,md}', {
  exclude: ['src/components/pages/editor/monaco-dts.js']
})

const claims = sources.flatMap(uptimeFiguresOf)

test('every typed Microlink uptime figure matches the plan promise', () => {
  expect(claims.length).toBeGreaterThan(0)
  expect(
    claims
      .filter(({ figure }) => figure !== UPTIME_SLA)
      .map(({ file, figure }) => `${file}: ${figure}`)
      .sort()
  ).toEqual(COMPETITOR_CLAIMS)
})

test('no stat tile or plan table types the uptime figure', () => {
  expect(
    sources.filter(
      file =>
        file.endsWith('.js') && TYPED_VALUE.test(readFileSync(file, 'utf8'))
    )
  ).toEqual(['src/helpers/pro-plans.js'])
})
