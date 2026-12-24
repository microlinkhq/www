import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { formatNumber } from '../../../../../src/helpers/format-number'
import {
  DEFAULT_PLAN,
  PLANS,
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

const PRICE = `$${DEFAULT_PLAN.monthlyPrice.USD}`
const VOLUME = formatNumber(DEFAULT_PLAN.reqsPerMonthTotal)
const PER_1000 = pricePerThousand(DEFAULT_PLAN, 'USD')

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const NOT_A_LONGER_NUMBER_BEFORE = '(?<!\\d)(?<!\\d[.,])'
const NOT_A_LONGER_NUMBER_AFTER = '(?![.,]?\\d)'

const microlinkNumber = (text, before = NOT_A_LONGER_NUMBER_BEFORE) =>
  `${before}${escapeRegExp(text)}${NOT_A_LONGER_NUMBER_AFTER}`

const MICROLINK_LITERALS = new RegExp(
  PLANS.flatMap(plan => [
    microlinkNumber(`$${plan.monthlyPrice.USD}`, ''),
    microlinkNumber(plan.reqsPerMonth),
    microlinkNumber(pricePerThousand(plan, 'USD'))
  ]).join('|')
)

describe('Microlink literal guard', () => {
  test.each([
    PRICE,
    VOLUME,
    PER_1000,
    `${PRICE}, then`,
    `${VOLUME}, then`,
    `(${PER_1000})`
  ])('catches %s', literal => {
    expect(`costs ${literal}.`).toMatch(MICROLINK_LITERALS)
  })

  test.each([
    `${PRICE}0`,
    `${PRICE}.50`,
    `1${VOLUME}`,
    `${VOLUME},000`,
    `${VOLUME}.5`,
    `1${PER_1000}`,
    `1.${PER_1000}`,
    `${PER_1000}5`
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
