import { describe, expect, test } from 'vitest'

import {
  DEFAULT_PLAN,
  ENTRY_VOLUME,
  INDIA_PLAN,
  PLANS,
  STARTING_PRICE_EUR,
  STARTING_PRICE_USD,
  TOP_PLAN,
  entryPlanFor,
  planForVolume,
  pricePerThousand
} from '../../../src/helpers/pro-plans'

describe('plan lineup', () => {
  test('sells five named plans at the same number in USD and EUR', () => {
    expect(
      PLANS.map(({ name, reqsPerMonthTotal, monthlyPrice }) => [
        name,
        reqsPerMonthTotal,
        monthlyPrice.USD,
        monthlyPrice.EUR
      ])
    ).toEqual([
      ['Hobby', 2000, 19, 19],
      ['Plus', 10000, 59, 59],
      ['Pro', 25000, 99, 99],
      ['Growth', 300000, 399, 399],
      ['Scale', 750000, 749, 749]
    ])
  })

  test('labels each volume and keeps the ids unique', () => {
    expect(PLANS.map(plan => plan.reqsPerMonthPretty)).toEqual([
      '2K',
      '10K',
      '25K',
      '300K',
      '750K'
    ])
    expect(PLANS.map(plan => plan.reqsPerMonth)).toEqual([
      '2,000',
      '10,000',
      '25,000',
      '300,000',
      '750,000'
    ])
    expect(new Set(PLANS.map(plan => plan.id)).size).toBe(PLANS.length)
  })

  test('enters on Hobby and tops out on Scale', () => {
    expect([DEFAULT_PLAN.name, TOP_PLAN.name]).toEqual(['Hobby', 'Scale'])
    expect([STARTING_PRICE_USD, STARTING_PRICE_EUR, ENTRY_VOLUME]).toEqual([
      '$19',
      '€19',
      '2,000'
    ])
  })

  test('prices each plan per 1,000 requests', () => {
    expect(PLANS.map(plan => pricePerThousand(plan, 'USD'))).toEqual([
      '9.50',
      '5.90',
      '3.96',
      '1.33',
      '1.00'
    ])
  })
})

describe('planForVolume', () => {
  test.each([
    [1, 'Hobby'],
    [2000, 'Hobby'],
    [2001, 'Plus'],
    [25000, 'Pro'],
    [46000, 'Growth'],
    [750000, 'Scale'],
    [2000000, 'Scale']
  ])('%d requests a month fit %s', (volume, name) => {
    expect(planForVolume(volume).name).toBe(name)
  })
})

describe('India plan', () => {
  test('is a fixed 1,000 requests a month for 4 in either currency', () => {
    expect(INDIA_PLAN).toMatchObject({
      id: 'india-1k',
      name: 'Starter',
      reqsPerMonth: '1,000',
      reqsPerMonthTotal: 1000,
      monthlyPrice: { USD: 4, EUR: 4 }
    })
  })

  test('is not in the plan list every visitor sees', () => {
    expect(PLANS).not.toContain(INDIA_PLAN)
    expect(PLANS.map(plan => plan.id)).not.toContain('india-1k')
  })
})

describe('entryPlanFor', () => {
  test('India enters on the India plan', () => {
    expect(entryPlanFor('IN')).toBe(INDIA_PLAN)
  })

  test.each([undefined, 'US', 'ES', ''])(
    'region %j enters on the cheapest listed plan',
    region => {
      const entry = entryPlanFor(region)
      expect(entry).toBe(DEFAULT_PLAN)
      expect(entry.monthlyPrice.USD).toBe(
        Math.min(...PLANS.map(plan => plan.monthlyPrice.USD))
      )
    }
  )
})
