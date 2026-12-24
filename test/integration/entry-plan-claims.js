import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')

const PRO_ONLY_FACTS_STATED_FOR_EVERY_PAID_PLAN = [
  /paid plans start at/i,
  /\[paid plan\]\(\/pricing\) from \$/i,
  /whichever tier/i,
  /every self-serve (?:plan|tier|<Link[^>]*>tier)/i,
  /every paid plan prices/i,
  /per 1,000 requests on every (?:tier|plan)/i,
  /price per 1,000 does not move with the plan/i
]

const RETIRED_PRICING_CLAIMS = [
  /\b(?:45,?500|46,?[05]00|46K|420,?000|420K)\b/,
  /€(?:39|45)\b/,
  /\bPro(?: plans?)? (?:is |at |costs |starts? at |from )?\$49\b/i,
  /\$49 Pro\b/,
  /\b(?:every|whichever|any|each) (?:self-serve )?Pro (?:plan|tier)\b/i,
  /\bself-serve Pro\b/i
]

const matches = patterns => text => patterns.some(pattern => pattern.test(text))

const flagged = matches(PRO_ONLY_FACTS_STATED_FOR_EVERY_PAID_PLAN)

const retired = matches(RETIRED_PRICING_CLAIMS)

const sourcesOf = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return sourcesOf(full)
    return /\.(jsx?|md)$/.test(entry.name) ? [full] : []
  })

describe('entry plan claims', () => {
  test('the guard reads each claim it was written for', () => {
    expect(
      [
        'and paid plans start at 46,000 a month',
        'on a [paid plan](/pricing) from $49 per month',
        'whichever tier you pick',
        'Every self-serve tier works out',
        "Every self-serve <Link href='/pricing'>tier</Link> works out",
        '$1.07 on every self-serve plan',
        'every paid plan prices Search the same',
        'One price per 1,000 requests on every tier',
        'and the price per 1,000 does not move with the plan'
      ].filter(text => !flagged(text))
    ).toEqual([])
    expect(flagged('Pro plans start at 46,000 a month')).toBe(false)
  })

  test('no copy states a Pro price or volume for every paid plan', () => {
    expect(
      sourcesOf(SRC).filter(file => flagged(fs.readFileSync(file, 'utf8')))
    ).toEqual([])
  })

  test('the guard reads each retired price and volume', () => {
    expect(
      [
        '46,000 requests a month',
        'the 45,500 plan',
        '46K req/month',
        'up to 420,000',
        'from €39',
        '€45 a month',
        'Pro plans from $49',
        'Pro is $49 a month',
        'the $49 Pro plan',
        'on every self-serve Pro plan',
        'whichever Pro tier you pick',
        'self-serve Pro tops out'
      ].filter(text => !retired(text))
    ).toEqual([])
    expect(
      [
        'ScraperAPI Hobby is $49/month',
        'Pro is $99 a month',
        '460,000 credits'
      ].filter(retired)
    ).toEqual([])
  })

  test('no copy quotes a retired price, volume or single Pro rate', () => {
    expect(
      sourcesOf(SRC).filter(
        file =>
          !file.endsWith('changelog.md') &&
          retired(fs.readFileSync(file, 'utf8'))
      )
    ).toEqual([])
  })
})
