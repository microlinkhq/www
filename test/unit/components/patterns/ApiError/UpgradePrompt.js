import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import { INDIA_PLAN, PLANS } from '../../../../../src/helpers/pro-plans'
import {
  ENTRY_PLAN,
  UpgradePrompt,
  hasUpgradePrompt,
  upgradeCodeFor
} from '../../../../../src/components/patterns/ApiError/UpgradePrompt'
import { KEYLESS_REQUESTS_PER_DAY } from '../../../../../src/helpers/free-tier'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => ({
    canonicalUrl: 'https://microlink.io'
  })
}))

const visitor = vi.hoisted(() => ({ currency: 'USD', region: undefined }))

vi.mock('components/hook/use-currency', async importOriginal => {
  const actual = await importOriginal()
  const SeededProvider = ({ children }) => (
    <actual.CurrencyContext.Provider value={[visitor.currency, visitor.region]}>
      {children}
    </actual.CurrencyContext.Provider>
  )
  return { ...actual, CurrencyProvider: SeededProvider }
})

const render = code =>
  renderMarkup(<UpgradePrompt code={code} source='embed-url' />, {
    url: '/tools/embed-url'
  })

const renderFor = (code, { currency, region }) => {
  Object.assign(visitor, { currency, region })
  try {
    return render(code)
  } finally {
    Object.assign(visitor, { currency: 'USD', region: undefined })
  }
}

describe('UpgradePrompt', () => {
  test('covers the errors a Pro plan fixes, nothing else', () => {
    expect(hasUpgradePrompt('EANIMATEDSCREENSHOT')).toBe(true)
    expect(hasUpgradePrompt('EPROXYNEEDED')).toBe(true)
    expect(hasUpgradePrompt('ERATE')).toBe(true)
    expect(hasUpgradePrompt('ETIMEOUT')).toBe(false)
    expect(hasUpgradePrompt('EFATAL')).toBe(false)
    expect(hasUpgradePrompt(undefined)).toBe(false)
    expect(hasUpgradePrompt('toString')).toBe(false)
  })

  test('maps rate limits by code or status to ERATE', () => {
    expect(upgradeCodeFor({ statusCode: 429 })).toBe('ERATE')
    expect(upgradeCodeFor({ statusCode: 'ERATE' })).toBe('ERATE')
    expect(upgradeCodeFor({ code: 429 })).toBe('ERATE')
    expect(upgradeCodeFor({ code: 'ERATE' })).toBe('ERATE')
    expect(upgradeCodeFor({ code: 'ERATE', keyed: true })).toBeNull()
    expect(upgradeCodeFor({ code: 429, keyed: true })).toBeNull()
    expect(upgradeCodeFor({ statusCode: 429, keyed: true })).toBeNull()
    expect(upgradeCodeFor({ statusCode: 429, code: 'ECONCURRENCY' })).toBeNull()
    expect(upgradeCodeFor({ statusCode: 'ERATE', keyed: true })).toBeNull()
    expect(upgradeCodeFor({ code: 'EPROXYNEEDED', keyed: true })).toBe(
      'EPROXYNEEDED'
    )
    expect(upgradeCodeFor({ code: 'EPROXYNEEDED' })).toBe('EPROXYNEEDED')
    expect(upgradeCodeFor({ code: 'ETIMEOUT' })).toBeNull()
    expect(upgradeCodeFor(undefined)).toBeNull()
  })

  test('sells the cheapest plan', () => {
    const prices = PLANS.map(plan => plan.monthlyPrice.USD)
    expect(ENTRY_PLAN.monthlyPrice.USD).toBe(Math.min(...prices))
    expect(ENTRY_PLAN.name).toBe('Hobby')
  })

  test('animated screenshot prompt states both time limits', () => {
    const markup = render('EANIMATEDSCREENSHOT')
    expect(markup).toContain('This animated screenshot needs more time')
    expect(markup).toContain('within 30 seconds')
    expect(markup).toContain('On Pro,')
    expect(markup).toContain('up to 60 seconds')
    expect(markup).toMatch(/<a[^>]*>Get Pro for \$99\/month<\/a>/)
    expect(markup).toContain('requests=25000')
    expect(markup).not.toContain('Hobby')
    expect(markup).toContain('cta=embed-url:animated-screenshot')
    expect(upgradeCodeFor({ code: 'EANIMATEDSCREENSHOT' })).toBe(
      'EANIMATEDSCREENSHOT'
    )
    expect(upgradeCodeFor({ code: 'EANIMATEDSCREENSHOT', keyed: true })).toBe(
      'EANIMATEDSCREENSHOT'
    )
  })

  test('antibot prompt sends the visitor to the dashboard buy dialog', () => {
    const markup = render('EPROXYNEEDED')
    expect(markup).toContain('This site blocks bots')
    expect(markup).toMatch(/<a[^>]*>Get Hobby for \$19\/month<\/a>/)
    expect(markup).toContain('redirect=/plans/create')
    expect(markup).toContain('requests=2000')
    expect(markup).toContain('cta=embed-url:antibot')
    expect(markup).not.toContain('free API key')
    expect(markup).not.toContain('No credit card')
  })

  test('rate limit prompt states the anonymous limit and the entry quota', () => {
    const markup = render('ERATE')
    expect(markup).toContain('Daily limit reached')
    expect(markup).toContain(`${KEYLESS_REQUESTS_PER_DAY} anonymous requests`)
    expect(markup).toContain(`${ENTRY_PLAN.reqsPerMonth} requests a month`)
    expect(markup).toContain('Get Hobby for')
  })

  test('lists the entry plan facts', () => {
    const markup = render('EPROXYNEEDED')
    expect(markup).toContain(`${ENTRY_PLAN.reqsPerMonth} requests/month`)
    expect(markup).toContain('Proxy included')
    expect(markup).toContain('Cancel anytime')
  })

  describe('for a visitor in India', () => {
    test('sells 1,000 requests a month for $4', () => {
      const markup = renderFor('ERATE', { currency: 'USD', region: 'IN' })
      expect(markup).toMatch(/<a[^>]*>Get Starter for \$4\/month<\/a>/)
      expect(markup).toContain('Starter gives you 1,000 requests a month.')
      expect(markup).not.toContain('$19')
      expect(markup).not.toContain('2,000')
    })

    test('prices in euros when the page shows EUR', () => {
      const markup = renderFor('EPROXYNEEDED', {
        currency: 'EUR',
        region: 'IN'
      })
      expect(markup).toMatch(/<a[^>]*>Get Starter for €4\/month<\/a>/)
      expect(markup).toContain('On Starter, the request goes through our proxy')
      expect(markup).not.toContain('€19')
    })

    test('hands the dashboard requests=1000 on the buy link', () => {
      const markup = renderFor('EPROXYNEEDED', {
        currency: 'USD',
        region: 'IN'
      })
      expect(markup).toContain('redirect=/plans/create')
      expect(markup).toContain('requests=1000')
      expect(markup).toContain('cta=embed-url:antibot')
    })

    test('lists facts that match the plan', () => {
      const markup = renderFor('EPROXYNEEDED', {
        currency: 'USD',
        region: 'IN'
      })
      expect(markup).toContain(`${INDIA_PLAN.reqsPerMonth} requests/month`)
      expect(markup).toContain('No daily cap')
      expect(markup).toContain('Proxy included')
      expect(markup).not.toContain('2,000')
    })
  })

  test('a visitor in India is offered the plan with more time, not Starter', () => {
    const markup = renderFor('EANIMATEDSCREENSHOT', {
      currency: 'USD',
      region: 'IN'
    })
    expect(markup).toContain('On Pro,')
    expect(markup).not.toContain('Starter')
    expect(markup).not.toContain('No daily cap')
  })

  describe('for everyone else', () => {
    test('names Hobby wherever the entry plan solves the error', () => {
      expect(render('EPROXYNEEDED')).toContain('On Hobby,')
      expect(render('ERATE')).toContain(
        'Hobby gives you 2,000 requests a month.'
      )
    })

    test.each([
      ['US', 'USD', undefined, '$19'],
      ['Spain', 'EUR', undefined, '€19']
    ])('%s sees the entry plan', (_, currency, region, price) => {
      const markup = renderFor('ERATE', { currency, region })
      expect(markup).toContain(`Get Hobby for ${price}/month`)
      expect(markup).toContain(`${ENTRY_PLAN.reqsPerMonth} requests a month`)
      expect(markup).toContain('requests=2000')
      expect(markup).not.toContain('No daily cap')
    })
  })

  test('copy has no em dashes', () => {
    expect(
      render('EPROXYNEEDED') + render('ERATE') + render('EANIMATEDSCREENSHOT')
    ).not.toContain('—')
  })
})
