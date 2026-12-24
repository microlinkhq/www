import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const SOURCE_SUFFIX = /\.(jsx?|md)$/
const DATED_OR_GENERATED = [
  'content/fragments/changelog.md',
  'content/blog/product-brief-1.md',
  'components/pages/editor/monaco-dts.js'
]

const UNCAPPED_CLAIMS = {
  'unlimited concurrency':
    /\b(?:unlimited|uncapped) (?:concurren|parallel)|\bconcurrency ceiling\b|\|\s*Concurrency\s*\|[^\n]*Unlimited|label: 'Concurrency',\s*values: \[[^\]]*∞/i,
  'no throttling':
    /\b(?:no|without|never) throttl|\bunthrottled\b|\bappl(?:y|ies) no throttling|\bdoes not (?:itself )?throttle\b|\bdon['’]t throttle\b/i,
  'the quota as the only limit':
    /\bas many (?:parallel )?(?:screenshot )?requests as (?:your|the)(?: monthly)? quota|\bonly (?:limit|ceiling|bound)\b[^.'`]{0,30}\bquota\b|\bquota is (?:your|the) only\b|\b(?:limited|capped|bounded) (?:only )?by (?:your |the |the monthly )?quota\b|\bcapped by quota\b/i,
  'a rate limit claim that does not name its window':
    /\b(?:no|without(?: a)?) rate[ -]limit|\bnever rate-limited\b|\bno paid plan has a rate limit\b/i
}

const toPlainText = source =>
  source
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/\{' '\}/g, ' ')
    .replace(/&nbsp;|\\u00a0/g, ' ')
    .replace(/\s+/g, ' ')

const sourceFiles = fs
  .readdirSync(SRC, { recursive: true })
  .filter(
    file => SOURCE_SUFFIX.test(file) && !DATED_OR_GENERATED.includes(file)
  )

const claimsIn = text =>
  Object.entries(UNCAPPED_CLAIMS)
    .filter(([, pattern]) => pattern.test(text))
    .map(([claim]) => claim)

describe('paid plans cap concurrent requests', () => {
  test.each([
    'Unlimited concurrency, not 2',
    'No concurrency ceiling on paid plans',
    '| Concurrency | 2 concurrent requests | Unlimited |',
    'Microlink applies no throttling on paid plans',
    "Paid plans don't throttle",
    'run as many parallel requests as your quota allows',
    'your quota is the only limit',
    'parallel requests limited only by your quota',
    'Paid plans are capped by quota, never by rate',
    'There is no rate limit on paid plans'
  ])('the guard catches "%s"', claim => {
    expect(claimsIn(claim)).not.toEqual([])
  })

  test('the guard allows a named window', () => {
    expect(claimsIn('No per-minute rate limit on paid plans')).toEqual([])
  })

  test('no page claims paid plans are uncapped', () => {
    const offenders = sourceFiles.flatMap(file =>
      claimsIn(toPlainText(fs.readFileSync(path.join(SRC, file), 'utf8'))).map(
        claim => `${file}: ${claim}`
      )
    )
    expect(offenders).toEqual([])
  })
})
