import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const SOURCE_SUFFIX = /\.(jsx?|md)$/
const DATED_OR_GENERATED = ['components/pages/editor/monaco-dts.js']

const UNCAPPED_CLAIMS = {
  'unlimited concurrency':
    /\b(?:unlimited|uncapped) (?:concurren|parallel)|\bconcurrency ceiling\b|\|\s*Concurrency\s*\|[^\n]*Unlimited|label: 'Concurrency',\s*values: \[[^\]]*∞/i,
  'no throttling':
    /\b(?:no|without|never) throttl|\bunthrottled\b|\bdoes not (?:itself )?throttle\b|\bdon['’]t throttle\b/i,
  'the quota as the only limit':
    /\bas many (?:parallel )?(?:screenshot )?requests as (?:your|the)(?: monthly)? quota|\bonly (?:limit|ceiling|bound)\b[^.'`]{0,30}\bquota\b|\bquota is (?:your|the) only\b|\b(?:limited|capped|bounded) (?:only )?by (?:your |the |the monthly )?quota\b/i,
  'a rate limit claim that does not name its window':
    /\b(?:no|without(?: a)?) rate[ -](?:limit|cap\b)|\bnever rate-limited\b|\bno paid plan has a rate limit\b/i
}

const stripTags = source => source.replace(/<\/?[A-Za-z][^>]*>/g, '')

const collapseSpaces = source =>
  source
    .replace(/\{' '\}/g, ' ')
    .replace(/&nbsp;|\\u00a0/g, ' ')
    .replace(/\s+/g, ' ')

const sourceFiles = fs
  .readdirSync(SRC, { recursive: true })
  .filter(
    file => SOURCE_SUFFIX.test(file) && !DATED_OR_GENERATED.includes(file)
  )

const claimsIn = source => {
  const texts = [source, stripTags(source)].map(collapseSpaces)
  return Object.entries(UNCAPPED_CLAIMS)
    .filter(([, pattern]) => texts.some(text => pattern.test(text)))
    .map(([claim]) => claim)
}

describe('paid plans cap concurrent requests', () => {
  test.each([
    'Unlimited concurrency, not 2',
    'uncapped parallel requests',
    'No concurrency ceiling on paid plans',
    '| Concurrency | 2 concurrent requests | Unlimited |',
    "label: 'Concurrency', values: ['2', '∞']",
    'no throttling',
    'without throttling',
    'never throttled',
    'unthrottled on paid plans',
    'Microlink applies no throttling',
    'the plans apply no throttling',
    'Microlink does not throttle',
    'Microlink does not itself throttle',
    "Paid plans don't throttle",
    'Paid plans don’t throttle',
    'as many parallel requests as your quota allows',
    'as many screenshot requests as the monthly quota allows',
    'the only limit is your quota',
    'the only ceiling is the monthly quota',
    'the only bound is the quota',
    'your quota is the only limit',
    'the quota is the only ceiling',
    'parallel requests limited only by your quota',
    'bounded by the monthly quota',
    'Paid plans are capped by quota, never by rate',
    'There is no rate limit on paid plans',
    'served without a rate limit',
    'without rate-limits',
    'Never rate-limited',
    'no paid plan has a rate limit',
    'no <b>rate limit</b>',
    "no{' '}rate limit",
    'no&nbsp;rate limit',
    'no\\u00a0rate limit',
    'no\n        rate limit',
    'Microlink has no rate\\u00a0cap.',
    "<Title highlight='Unlimited concurrency' />"
  ])('the guard catches "%s"', claim => {
    expect(claimsIn(claim)).not.toEqual([])
  })

  test('the guard allows a named window', () => {
    expect(claimsIn('No per-minute rate limit on paid plans')).toEqual([])
  })

  test('no page claims paid plans are uncapped', () => {
    const offenders = sourceFiles.flatMap(file =>
      claimsIn(fs.readFileSync(path.join(SRC, file), 'utf8')).map(
        claim => `${file}: ${claim}`
      )
    )
    expect(offenders).toEqual([])
  })
})
