import { describe, expect, test, vi } from 'vitest'

import { PRICE_COMPARISON as APIFLASH } from '../../../../src/components/pages/apiflash/shared'
import { PRICE_COMPARISON as CLOUDFLARE } from '../../../../src/components/pages/cloudflare/shared'
import { PRICE_COMPARISON as SCREENSHOTAPI } from '../../../../src/components/pages/screenshotapi/shared'
import { PRICE_COMPARISON as SCREENSHOTLAYER } from '../../../../src/components/pages/screenshotlayer/shared'
import { PRICE_COMPARISON as SCREENSHOTMACHINE } from '../../../../src/components/pages/screenshotmachine/shared'
import { PRICE_COMPARISON as SCREENSHOTONE } from '../../../../src/components/pages/screenshotone/shared'
import { PRICE_COMPARISON as THUMIO } from '../../../../src/components/pages/thumio/shared'
import { PRICE_COMPARISON as URL2PNG } from '../../../../src/components/pages/url2png/shared'
import { PRICE_COMPARISON as URLBOX } from '../../../../src/components/pages/urlbox/shared'
import { PLANS } from '../../../../src/helpers/pro-plans'

vi.mock('helpers/template', () => ({ template: value => value }))

const plain = text => text.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-')

const COMPARED = [
  ['apiflash', APIFLASH, 'Plus', 'Microlink Plus costs $24 more per month'],
  [
    'screenshotapi',
    SCREENSHOTAPI,
    'Growth',
    'ScreenshotAPI Growth costs $330 less than Microlink Growth'
  ],
  [
    'screenshotlayer',
    SCREENSHOTLAYER,
    'Growth',
    'Screenshotlayer Professional costs $339.01 less. At 80,000, its overage brings the bill to $459.94, above Microlink Growth at $399'
  ],
  [
    'screenshotmachine',
    SCREENSHOTMACHINE,
    'Pro',
    'Screenshot Machine Pro costs €40 less per month'
  ],
  [
    'screenshotone',
    SCREENSHOTONE,
    'Plus',
    'ScreenshotOne Growth costs $20 more per month'
  ],
  [
    'url2png',
    URL2PNG,
    'Growth',
    'Killinit costs $200 less. With its overage, 300,000 would cost $1,199'
  ],
  [
    'urlbox',
    URLBOX,
    'Plus',
    'Microlink Plus costs $10 more per month for 2× the volume: $5.90 per 1,000 against $9.80'
  ]
]

describe('screenshot alternative prices', () => {
  test.each(COMPARED)(
    '%s compares the smallest plan that covers the competitor volume and says who costs less',
    (_, { microlink, competitor, caption, note }, name, claim) => {
      expect(microlink.plan.name).toBe(name)
      const smaller = PLANS.slice(0, PLANS.indexOf(microlink.plan))
      expect(microlink.plan.reqsPerMonthTotal).toBeGreaterThanOrEqual(
        competitor.quota
      )
      smaller.forEach(plan =>
        expect(plan.reqsPerMonthTotal).toBeLessThan(competitor.quota)
      )
      expect(plain(caption)).toContain(`Microlink ${name} bills requests`)
      expect(plain(note)).toContain(claim)
    }
  )

  test('thumio prices the volume its monthly minimum covers', () => {
    expect(THUMIO.microlink.plan.name).toBe('Growth')
    expect(THUMIO.competitor.items.map(plain)).toContain(
      'The $20 minimum covers 200,000 hits; 300,000 cost $30'
    )
  })

  test('cloudflare prices the captures its included hours cover', () => {
    expect(CLOUDFLARE.microlink.plan.name).toBe('Plus')
    expect(
      CLOUDFLARE.competitor.items
        .filter(item => typeof item === 'string')
        .map(plain)
    ).toContain(
      '10,000 captures at ~5 s each: about $5.36/month including the $5 base'
    )
  })
})
