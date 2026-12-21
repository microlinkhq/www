import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  CurrencyProvider,
  detectRegion,
  useCurrencyContext
} from '../../../../src/components/hook/use-currency'
import { renderMarkup } from '../../../utils/render-markup'

const inTimeZone = timeZone =>
  vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => ({
    resolvedOptions: () => ({ timeZone })
  }))

const Probe = () => {
  const [currency, region] = useCurrencyContext()
  return <span>{`${currency}:${region ?? 'none'}`}</span>
}

afterEach(() => vi.restoreAllMocks())

describe('detectRegion', () => {
  test.each([
    ['Asia/Kolkata', 'IN'],
    ['Asia/Calcutta', 'IN'],
    ['America/New_York', undefined],
    ['Europe/Madrid', undefined]
  ])('%s is %s', (timeZone, region) => {
    inTimeZone(timeZone)
    expect(detectRegion()).toBe(region)
  })

  test('an unreadable timezone has no region', () => {
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => {
      throw new Error('no Intl')
    })
    expect(detectRegion()).toBeUndefined()
  })
})

describe('CurrencyProvider on the server', () => {
  test('defaults to USD and no region until the browser timezone is read', () => {
    inTimeZone('Asia/Kolkata')
    const markup = renderMarkup(
      <CurrencyProvider>
        <Probe />
      </CurrencyProvider>
    )
    expect(markup).toBe('<span>USD:none</span>')
  })

  test('the context default has no region either', () => {
    expect(renderMarkup(<Probe />)).toBe('<span>USD:none</span>')
  })
})
