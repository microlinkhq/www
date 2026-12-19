import { describe, expect, test } from 'vitest'

import { PANELS } from '../../../../../src/components/pages/home/examples-panels'
import heroDemoRequests from '../../../../../src/components/pages/home/hero-demo-requests'
import stripeBrand from '../../../../utils/fixtures/brand/stripe.com.json'

describe('home examples panels', () => {
  test('the brand panel calls microlink.brand for the brand demo URL', () => {
    const brand = PANELS.find(panel => panel.id === 'brand')
    expect(brand).toBeDefined()
    expect(brand.snippet).toContain('microlink.brand(')
    expect(brand.snippet).toContain(heroDemoRequests.DEMO_URLS.brand)
    expect(brand.snippet).toContain('{ logo, colors, typography }')
    expect(brand.snippet).toContain(stripeBrand.colors.primary)
    expect(brand.snippet).toContain(stripeBrand.typography.fonts[0].family)
  })

  test('no panel still sells the retired logo product', () => {
    expect(PANELS.map(panel => panel.id)).not.toContain('logo')
    expect(
      PANELS.some(panel => panel.snippet.includes('microlink.logo('))
    ).toBe(false)
  })
})
