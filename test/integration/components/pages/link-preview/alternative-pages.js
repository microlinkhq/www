import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { formatNumber } from '../../../../../src/helpers/format-number'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from '../../../../../src/helpers/free-tier'
import {
  DEFAULT_PLAN,
  pricePerThousand
} from '../../../../../src/helpers/pro-plans'

const ROOT = process.cwd()
const SLUGS = ['renderkit', 'linkpreview', 'opengraph']
const FAMILY_DIR = 'src/components/pages/link-preview'

const familyFiles = () =>
  fs
    .readdirSync(path.join(ROOT, FAMILY_DIR))
    .filter(file => file.startsWith('alternative'))
    .map(file => `${FAMILY_DIR}/${file}`)

const SOURCES = [
  ...SLUGS.map(slug => `src/components/pages/${slug}/shared.js`),
  ...SLUGS.map(slug => `src/pages/alternative/${slug}.js`),
  ...familyFiles()
].map(file => [file, fs.readFileSync(path.join(ROOT, file), 'utf8')])

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const SPACE = '(?: |\u00a0|\\\\u00a0|&nbsp;)'

const NOT_A_LONGER_NUMBER_BEFORE = '(?<!\\d)(?<!\\d[.,])'
const NOT_A_LONGER_NUMBER_AFTER = '(?![.,]?\\d)'

const microlinkNumber = text =>
  `${NOT_A_LONGER_NUMBER_BEFORE}${escapeRegExp(
    text
  )}${NOT_A_LONGER_NUMBER_AFTER}`
const dailyRequests = count => `\\b${count}${SPACE}requests`

const MICROLINK_LITERALS = new RegExp(
  [
    `\\$${DEFAULT_PLAN.monthlyPrice.USD}${NOT_A_LONGER_NUMBER_AFTER}`,
    microlinkNumber(formatNumber(DEFAULT_PLAN.reqsPerMonthTotal)),
    microlinkNumber(pricePerThousand(DEFAULT_PLAN, 'USD')),
    dailyRequests(FREE_PLAN_REQUESTS_PER_DAY),
    dailyRequests(KEYLESS_REQUESTS_PER_DAY)
  ].join('|')
)

const PRICE = `$${DEFAULT_PLAN.monthlyPrice.USD}`
const VOLUME = formatNumber(DEFAULT_PLAN.reqsPerMonthTotal)
const PER_1000 = pricePerThousand(DEFAULT_PLAN, 'USD')

describe('Microlink literal guard', () => {
  test.each([
    PRICE,
    VOLUME,
    PER_1000,
    `${PRICE}, then`,
    `${VOLUME}, then`,
    `(${PER_1000})`,
    `${FREE_PLAN_REQUESTS_PER_DAY} requests`,
    `${FREE_PLAN_REQUESTS_PER_DAY}\\u00a0requests`,
    `${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests`,
    `${KEYLESS_REQUESTS_PER_DAY}&nbsp;requests`
  ])('catches %s', literal => {
    expect(`costs ${literal}.`).toMatch(MICROLINK_LITERALS)
  })

  test.each([
    `${PRICE}0`,
    `${PRICE}.50`,
    `1${VOLUME}`,
    `${VOLUME},000`,
    `1${PER_1000}`,
    `${PER_1000}5`,
    `${VOLUME}.5`,
    `1${FREE_PLAN_REQUESTS_PER_DAY} requests`,
    `${PRICE.slice(1)} requests`
  ])('lets %s through', text => {
    expect(`costs ${text}.`).not.toMatch(MICROLINK_LITERALS)
  })
})

describe('link preview alternative sources', () => {
  test('cover the family module and its hero', () => {
    expect(SOURCES.map(([file]) => file)).toEqual(
      expect.arrayContaining([
        `${FAMILY_DIR}/alternative.js`,
        `${FAMILY_DIR}/alternative-hero.js`
      ])
    )
  })

  test.each(SOURCES)('%s has no em dash', (_, source) => {
    expect(source).not.toContain('—')
  })

  test.each(SOURCES)('%s types no Microlink number', (_, source) => {
    expect(source).not.toMatch(MICROLINK_LITERALS)
  })

  test.each(SOURCES)(
    '%s says the free endpoint, never keyless',
    (_, source) => {
      expect(source).not.toMatch(/\bkeyless\b/i)
    }
  )
})
