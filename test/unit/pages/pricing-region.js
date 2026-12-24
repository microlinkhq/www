import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import PricingPage from '../../../src/pages/pricing'
import { renderMarkup, textOf } from '../../utils/render-markup'

const visitor = vi.hoisted(() => ({ currency: 'USD', region: undefined }))

vi.mock('helpers/template', () => ({ template: code => code }))
vi.mock('components/hook/use-oss-total-stars', () => ({
  useOssTotalStars: () => 0
}))
vi.mock('components/elements/Meta/Meta', () => ({ default: () => null }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/hook/use-currency', async importOriginal => {
  const actual = await importOriginal()
  const SeededProvider = ({ children }) => (
    <actual.CurrencyContext.Provider value={[visitor.currency, visitor.region]}>
      {children}
    </actual.CurrencyContext.Provider>
  )
  return { ...actual, CurrencyProvider: SeededProvider }
})

const closingLineFor = (currency, region) => {
  Object.assign(visitor, { currency, region })
  return textOf(renderMarkup(<PricingPage />, { url: '/pricing' })).match(
    /no credit card\. Plans from [^.]+/
  )[0]
}

describe('pricing page closing line', () => {
  test.each([
    ['USD', undefined, 'Plans from $ 19'],
    ['EUR', undefined, 'Plans from € 19'],
    ['USD', 'IN', 'Plans from $ 4'],
    ['EUR', 'IN', 'Plans from € 4']
  ])('%s with region %s says %s', (currency, region, line) => {
    expect(closingLineFor(currency, region).replace(/\s+/g, ' ')).toContain(
      line.replace('$ ', '$').replace('€ ', '€')
    )
  })
})
