import React from 'react'
import { describe, expect, test, vi } from 'vitest'
import { PLANS } from '../../../../../src/helpers/pro-plans'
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

const render = code =>
  renderMarkup(<UpgradePrompt code={code} source='embed-url' />, {
    url: '/tools/embed-url'
  })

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
    expect(upgradeCodeFor({ statusCode: 'ERATE', keyed: true })).toBeNull()
    expect(upgradeCodeFor({ code: 'EPROXYNEEDED', keyed: true })).toBe(
      'EPROXYNEEDED'
    )
    expect(upgradeCodeFor({ code: 'EPROXYNEEDED' })).toBe('EPROXYNEEDED')
    expect(upgradeCodeFor({ code: 'ETIMEOUT' })).toBeNull()
    expect(upgradeCodeFor(undefined)).toBeNull()
  })

  test('sells the cheapest Pro plan', () => {
    const prices = PLANS.map(plan => plan.monthlyPrice.USD)
    expect(ENTRY_PLAN.monthlyPrice.USD).toBe(Math.min(...prices))
    expect(ENTRY_PLAN.id).toBe('pro-1_625k-v4')
  })

  test('animated screenshot prompt states both time limits', () => {
    const markup = render('EANIMATEDSCREENSHOT')
    expect(markup).toContain('This animated screenshot needs more time')
    expect(markup).toContain('within 30 seconds')
    expect(markup).toContain('On Pro')
    expect(markup).toContain('up to 90 seconds')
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
    expect(markup).toMatch(/<a[^>]*>Get Pro for \$49\/month<\/a>/)
    expect(markup).toContain('redirect=/plans/create')
    expect(markup).not.toContain('requests=')
    expect(markup).toContain('cta=embed-url:antibot')
    expect(markup).not.toContain('free API key')
    expect(markup).not.toContain('No credit card')
  })

  test('rate limit prompt states the anonymous limit and the Pro quota', () => {
    const markup = render('ERATE')
    expect(markup).toContain('Daily limit reached')
    expect(markup).toContain(`${KEYLESS_REQUESTS_PER_DAY} anonymous requests`)
    expect(markup).toContain(`${ENTRY_PLAN.reqsPerMonth} requests a month`)
    expect(markup).toContain('Get Pro for')
  })

  test('lists the entry plan facts', () => {
    const markup = render('EPROXYNEEDED')
    expect(markup).toContain(`${ENTRY_PLAN.reqsPerMonth} requests/month`)
    expect(markup).toContain('Proxy included')
    expect(markup).toContain('Cancel anytime')
  })

  test('copy has no em dashes', () => {
    expect(
      render('EPROXYNEEDED') + render('ERATE') + render('EANIMATEDSCREENSHOT')
    ).not.toContain('—')
  })
})
