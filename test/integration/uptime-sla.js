import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { UPTIME_SLA } from '../../src/helpers/pro-plans'

const COMPETITOR_UPTIMES = ['99.95', '99.99']
const UPTIME_FIGURE = /(?<![\d.])9\d\.\d+(?![\d.]|px)/g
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
  })).filter(
    ({ figure, context }) =>
      UPTIME_WORDS.test(context) && !COMPETITOR_UPTIMES.includes(figure)
  )
}

const claims = globSync('src/**/*.{js,json,md}', {
  exclude: ['src/components/pages/editor/monaco-dts.js']
}).flatMap(uptimeFiguresOf)

test('every typed Microlink uptime figure matches the plan promise', () => {
  expect(claims.length).toBeGreaterThan(0)
  expect(
    claims
      .filter(({ figure }) => figure !== UPTIME_SLA)
      .map(({ file, figure }) => `${file}: ${figure}`)
  ).toEqual([])
})
