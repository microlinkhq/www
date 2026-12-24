import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import {
  DEFAULT_PLAN,
  PLANS,
  pricePerThousand
} from '../../src/helpers/pro-plans'

const SRC = path.join(process.cwd(), 'src')
const DATED_RECORDS = [
  path.join(SRC, 'content', 'fragments', 'changelog.md'),
  path.join(SRC, 'content', 'blog')
]
const CURRENCY = { '€': 'EUR', $: 'USD' }

const PRICE_FOR_REQUESTS =
  /([€$])(\d+(?:\.\d+)?)(?!\d)(?:\/month| (?:per|a) month)? (?:for|buys|covers) ([\d,]+)\b(?!,\d)/g
const REQUESTS_FOR_PRICE =
  /\b([\d,]+) (?:API )?requests,? (?:for|from|at) ([€$])(\d+(?:\.\d+)?)(?!\d)/g
const STARTING_PRICE =
  /\b(Hobby|Plus|Pro|Growth|Scale)(?: plans?)? (?:is |costs |start(?:s|ing)? at |from )([€$])(\d+(?:\.\d+)?)(?!\d)/g
const CARD_PRICE =
  /([€$])(\d+(?:\.\d+)?)(?!\d)\s*\/(?:mo|month)\s+([\d,]+)\s*requests/g
const SAME_PRICE =
  /same ([€$])(\d+(?:\.\d+)?)(?!\d), (?:Microlink gives you )?([\d,]+) requests/g
const PRO_ROW =
  /([€$])(\d+(?:\.\d+)?)(?!\d) Pro plan\b[^€$]{0,80}?([\d,]+) requests/g
const NAMED_TIER =
  /Microlink Pro, ([€$])(\d+(?:\.\d+)?)(?!\d)[^€$]{0,40}?([\d,]+) requests/g
const SAME_LABEL = /same ([€$])(\d+(?:\.\d+)?)(?!\d) (?:plan\b|per month)/g
const MICROLINK_TIER = /\b(?:Microlink['’]s|its) ([€$])(\d+) tier\b/g
const SOURCE_SUFFIX = /\.(jsx?|md)$/
const RATE = /\$(\d+\.\d\d) per (?:1,000|thousand)\b/g
const MICROLINK_RATE_SUBJECT = /Microlink|self-serve|rate holds at|^\s*At $/i
const SENTENCE_START = /(?:[.!?:;]\s|['"`(])(?=[^.!?:;'"`(]*$)/

const toPlainText = source =>
  source
    .replace(/\{'\\u2019'\}/g, '’')
    .replace(/\{' '\}/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/&nbsp;|\\u00a0/g, ' ')
    .replace(/&euro;/g, '€')
    .replace(/\\u20ac/g, '€')
    .replace(/\s+/g, ' ')

const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) return walk(full)
    return SOURCE_SUFFIX.test(entry.name) ? [full] : []
  })

const isDatedRecord = file =>
  DATED_RECORDS.some(
    record => file === record || file.startsWith(record + path.sep)
  )

const SOURCES = walk(SRC)
  .filter(file => !isDatedRecord(file))
  .map(file => ({
    file: path.relative(process.cwd(), file),
    text: toPlainText(fs.readFileSync(file, 'utf8'))
  }))

const toCount = digits => Number(digits.replace(/,/g, ''))
const planFor = requests =>
  PLANS.find(plan => plan.reqsPerMonthTotal === requests)
const planNamed = name => PLANS.find(plan => plan.name === name)
const planPriced = (price, currency) =>
  PLANS.find(plan => plan.monthlyPrice[currency] === price) ?? DEFAULT_PLAN

const sentenceBefore = (text, index) => {
  const head = text.slice(Math.max(0, index - 200), index)
  const start = head.search(SENTENCE_START)
  return start === -1 ? head : head.slice(start + 1)
}

const planPriceClaims = text => [
  ...[...text.matchAll(PRICE_FOR_REQUESTS)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planFor(toCount(match[3]))
  })),
  ...[...text.matchAll(REQUESTS_FOR_PRICE)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[2]],
    price: Number(match[3]),
    plan: planFor(toCount(match[1]))
  })),
  ...[...text.matchAll(STARTING_PRICE)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[2]],
    price: Number(match[3]),
    plan: planNamed(match[1])
  })),
  ...[...text.matchAll(MICROLINK_TIER)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planPriced(Number(match[2]), CURRENCY[match[1]])
  })),
  ...[...text.matchAll(CARD_PRICE)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planFor(toCount(match[3]))
  })),
  ...[...text.matchAll(SAME_PRICE)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planFor(toCount(match[3]))
  })),
  ...[...text.matchAll(PRO_ROW)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planFor(toCount(match[3]))
  })),
  ...[...text.matchAll(NAMED_TIER)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planFor(toCount(match[3]))
  })),
  ...[...text.matchAll(SAME_LABEL)].map(match => ({
    quote: match[0],
    currency: CURRENCY[match[1]],
    price: Number(match[2]),
    plan: planPriced(Number(match[2]), CURRENCY[match[1]])
  }))
]

const rateClaims = text =>
  [...text.matchAll(RATE)]
    .filter(match =>
      MICROLINK_RATE_SUBJECT.test(sentenceBefore(text, match.index))
    )
    .map(match => ({ quote: match[0], rate: match[1] }))

const PLAN_CLAIMS = SOURCES.flatMap(({ file, text }) =>
  planPriceClaims(text)
    .filter(claim => claim.plan)
    .map(claim => ({ file, ...claim }))
)

const RATE_CLAIMS = SOURCES.flatMap(({ file, text }) =>
  rateClaims(text).map(claim => ({ file, ...claim }))
)

const USD_RATES = PLANS.map(plan => pricePerThousand(plan, 'USD'))

describe('pro plan price', () => {
  test('a bigger plan bills a lower rate per 1,000 requests', () => {
    expect(USD_RATES.map(Number)).toEqual(
      USD_RATES.map(Number).sort((left, right) => right - left)
    )
  })

  test('dated records are the changelog file and files inside the blog', () => {
    const changelog = path.join(SRC, 'content', 'fragments', 'changelog.md')
    const post = path.join(SRC, 'content', 'blog', 'post.md')
    expect(isDatedRecord(changelog)).toBe(true)
    expect(isDatedRecord(post)).toBe(true)
    expect(isDatedRecord(`${changelog}x`)).toBe(false)
    expect(
      isDatedRecord(path.join(SRC, 'content', 'blog-extra', 'post.md'))
    ).toBe(false)
    expect(isDatedRecord(path.join(SRC, 'pages', 'pricing.js'))).toBe(false)
  })

  test('the guard reads js, jsx, and markdown sources', () => {
    expect(
      ['a.js', 'a.jsx', 'a.md'].filter(name => SOURCE_SUFFIX.test(name))
    ).toEqual(['a.js', 'a.jsx', 'a.md'])
  })

  test('the guard reads the pages, the components and the docs', () => {
    const files = SOURCES.map(({ file }) => file)
    expect(files).toEqual(
      expect.arrayContaining([
        path.join('src', 'pages', 'pricing.js'),
        path.join('src', 'components', 'pages', 'serpapi', 'shared.js'),
        path.join('src', 'content', 'docs', 'api', 'basics', 'rate-limit.md')
      ])
    )
  })

  test('the rate limit doc starts at the volume of the entry plan', () => {
    const { text } = SOURCES.find(({ file }) => file.endsWith('rate-limit.md'))
    expect(text).toContain(`starting from ${DEFAULT_PLAN.reqsPerMonth} `)
  })

  test('copy quotes each plan at the price helpers/pro-plans gives it', () => {
    const wrong = PLAN_CLAIMS.filter(
      claim => claim.plan.monthlyPrice[claim.currency] !== claim.price
    ).map(
      claim =>
        `${claim.file} → "${claim.quote}" but ${
          claim.plan.reqsPerMonth
        } requests cost ${claim.plan.monthlyPrice[claim.currency]} ${
          claim.currency
        }, read DEFAULT_PLAN or PLANS from helpers/pro-plans`
    )
    expect(wrong).toEqual([])
  })

  test('copy quotes the Microlink rate per 1,000 requests from the plans', () => {
    const wrong = RATE_CLAIMS.filter(
      claim => !USD_RATES.includes(claim.rate)
    ).map(
      claim =>
        `${claim.file} → "${
          claim.quote
        }" but no plan bills that, the rates are $${USD_RATES.join(', $')}`
    )
    expect(wrong).toEqual([])
  })

  test('the guard tells Microlink prices from competitor ones', () => {
    const flaggedPlan = sentence =>
      planPriceClaims(toPlainText(sentence)).some(
        claim =>
          claim.plan && claim.plan.monthlyPrice[claim.currency] !== claim.price
      )
    const flaggedRate = sentence =>
      rateClaims(toPlainText(sentence)).some(
        claim => !USD_RATES.includes(claim.rate)
      )

    expect(
      [
        'Microlink is $29/month for 2,000 requests',
        '2,000 requests for €29',
        'Pro plans start at €29/month',
        "<Link href='/pricing'>Pro plans</Link> starting at $29/month.",
        'Microlink’s $29 tier',
        "Microlink{'\\u2019'}s $29 tier",
        'from $29 for 2,000 to $600 for 750,000',
        '2,000 requests for $29.',
        '2,000 requests for $19.99',
        '€29 for 2,000, with proxy included',
        'includes 2,000 requests at $29',
        'tier is &euro;29/month for 2,000 requests',
        'comparison tier is \\u20ac29/month for 2,000 requests',
        '$29/month covers 2,000 requests',
        'Microlink $29 /mo 2,000 requests/month',
        'Pro €29 /month 2,000 requests/month',
        'for the same $29, 2,000 requests',
        'For the same $29, Microlink gives you 2,000 requests',
        'the $29 Pro plan on pricing: 2,000 requests',
        "Microlink Pro, $29', cells: ['2,000 requests'",
        'into the same $29 plan',
        'volume for the same $29 per month',
        '$29 per month for 2,000 requests',
        '$29 a month for 2,000 requests',
        '$29 buys 2,000 requests',
        '2,000 API requests for $29',
        '2,000 requests, for $29',
        '2,000 requests from $29',
        '2,000&nbsp;requests for $29',
        '2,000\\u00a0requests for $29',
        "2,000 requests{' '}for $29",
        '2,000\u00a0requests for $29',
        'Pro plan starts at €29/month',
        'Pro starts at €29/month',
        'Pro plans starts at €29/month',
        'Pro plans from €29',
        "Microlink's $29 tier",
        'on its €29 tier',
        'Microlink $29/mo 2,000 requests/month'
      ].filter(sentence => !flaggedPlan(sentence))
    ).toEqual([])
    expect(
      [
        'Iframely Business is $29/month for 20,000 hits.',
        'Urlbox Hi-Fi is $29/month for 5,000 renders',
        'Screenshot Machine Pro is listed at €59/month for 20,000 fresh screenshots',
        'Logo.dev Startup is $33 for 1,000,000 images',
        '2,000 requests at ~$0.00107 each',
        'Iframely gives you 20,000 hits at $29',
        'Thum.io $20 /mo then 10,000 screenshot hits',
        '$29.99 /mo for 30,000 snapshots',
        '2,000 requests for $19.00',
        'SerpApi Production, $150 with 15,000 searches'
      ].filter(flaggedPlan)
    ).toEqual([])
    expect(
      [
        'Microlink costs $1.25 per 1,000 requests',
        'Self-serve Pro plans cost $0.99 per 1,000 requests',
        'At $2.00 per 1,000 requests, the API bill grows',
        'Microlink costs $1.25 per thousand requests',
        'The rate holds at $1.25 per 1,000 requests'
      ].filter(sentence => !flaggedRate(sentence))
    ).toEqual([])
    expect(
      [
        'SerpApi costs $25.00 per 1,000 on Starter',
        'Urlbox Ultra is $99/month for 15,000 renders ($6.60 per 1,000).',
        'Fetch starts at $0.50 per 1,000 calls',
        'The Pro plan works out to about $0.75 per 1,000 markdown pages'
      ].filter(flaggedRate)
    ).toEqual([])
  })
})
