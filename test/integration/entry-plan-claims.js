import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { formatNumber } from '../../src/helpers/format-number'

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

const DAYS_PER_RETIRED_BILLING_MONTH = 28

const RETIRED_DAILY_PLAN_REQUESTS = [3000, 5000, 10000, 15000]

const RETIRED_MONTHLY_VOLUMES = [
  46000,
  ...RETIRED_DAILY_PLAN_REQUESTS.map(
    requests => requests * DAYS_PER_RETIRED_BILLING_MONTH
  )
]

const retiredPrice = (volume, rate) =>
  Math.round((volume / DAYS_PER_RETIRED_BILLING_MONTH / 1000) * rate)

const RETIRED_EUR_PRICES = RETIRED_MONTHLY_VOLUMES.map(volume =>
  retiredPrice(volume, 24)
)

const RETIRED_USD_PRICES = RETIRED_MONTHLY_VOLUMES.map(volume =>
  retiredPrice(volume, 30)
)

const volumeSpellings = volume =>
  `${formatNumber(volume)}|${volume}|${volume / 1000}K`

const RETIRED_PRICING_CLAIMS = [
  new RegExp(
    `\\b(?:45,?500|46,?500|${RETIRED_MONTHLY_VOLUMES.map(volumeSpellings).join(
      '|'
    )})\\b`
  ),
  new RegExp(`€(?:45|${RETIRED_EUR_PRICES.join('|')})\\b`),
  new RegExp(
    `\\bPro(?: plans?)? (?:is |at |costs |starts? at |from )?\\$(?:${RETIRED_USD_PRICES.join(
      '|'
    )})\\b`,
    'i'
  ),
  new RegExp(`\\$(?:${RETIRED_USD_PRICES.join('|')}) Pro\\b`),
  /\bMicrolink Pro\b/,
  /\bPro plans\b/i,
  /\b(?:a|with a) \[?Pro plan\]?(?!\.)/i,
  /\bFree (?:and|or) Pro\b/,
  /\bthe Pro API\b/,
  /\b(?:Business is|everything in|get on) Pro\b/i,
  /\bPro is self-serve\b/,
  /\b(?:timeout|seconds) on Pro\b/,
  /\b(?:and|the free plan can still pass on(?:&nbsp;| )) ?Pro(?: at)?\b(?= at|\.)/,
  /\b(?:every|whichever|any|each) (?:self-serve )?Pro (?:plan|tier)\b/i,
  /\bself-serve Pro\b/i
]

const OTHER_PRODUCT_OR_HISTORY = [
  'changelog.md',
  'unavatario-generally-available-now.md'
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
        'self-serve Pro tops out',
        '84,000 requests',
        'up to 140,000',
        '280K req/month',
        '€72 a month',
        '€360',
        'Pro at $300',
        'All [Microlink Pro](/pricing) plans',
        'see the Pro plans',
        'With a [Pro plan](/pricing)',
        'A Pro plan can take up to 90 seconds',
        'cancel a Free or Pro plan',
        'Free and Pro plans',
        'Business is the Pro API',
        'Business is Pro with invoicing',
        'Everything in Pro,',
        'Pro is self-serve by card',
        '90 second timeout on Pro and',
        '90 seconds on Pro.',
        'seconds and Pro at 90'
      ].filter(text => !retired(text))
    ).toEqual([])
    expect(
      [
        'ScraperAPI Hobby is $49/month',
        'Pro is $99 a month',
        '460,000 credits',
        'the Pro plan includes a 99.99% uptime SLA',
        'Screenshot Machine Pro costs less',
        '1,000 on Starter, 10 on Pro, up to 50 on Scale',
        'Upgrade to a Pro plan.”',
        'This Pro feature'
      ].filter(retired)
    ).toEqual([])
  })

  test('no copy quotes a retired price, volume or single Pro rate', () => {
    expect(
      sourcesOf(SRC).filter(
        file =>
          !OTHER_PRODUCT_OR_HISTORY.some(name => file.endsWith(name)) &&
          retired(fs.readFileSync(file, 'utf8'))
      )
    ).toEqual([])
  })
})
