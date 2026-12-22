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
    /no credit card\. \w+ plans start at [^.]+/
  )[0]
}

describe('pricing page closing line', () => {
  test.each([
    ['USD', undefined, 'Pro plans start at $ 49'],
    ['EUR', undefined, 'Pro plans start at € 39'],
    ['USD', 'IN', 'Paid plans start at $ 4'],
    ['EUR', 'IN', 'Paid plans start at € 4']
  ])('%s with region %s says %s', (currency, region, line) => {
    expect(closingLineFor(currency, region).replace(/\s+/g, ' ')).toContain(
      line.replace('$ ', '$').replace('€ ', '€')
    )
  })
})
