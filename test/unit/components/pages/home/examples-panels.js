import { describe, expect, test } from 'vitest'

import { PANELS } from '../../../../../src/components/pages/home/examples-panels'
import heroDemoRequests from '../../../../../src/components/pages/home/hero-demo-requests'

describe('home examples panels', () => {
  test('the brand panel calls microlink.brand for the brand demo URL', () => {
    const brand = PANELS.find(panel => panel.id === 'brand')
    expect(brand).toBeDefined()
    expect(brand.snippet).toContain('microlink.brand(')
    expect(brand.snippet).toContain(heroDemoRequests.DEMO_URLS.brand)
    expect(brand.snippet).toContain('{ logo, colors, typography }')
  })

  test('no panel still sells the retired logo product', () => {
    expect(PANELS.map(panel => panel.id)).not.toContain('logo')
    expect(
      PANELS.some(panel => panel.snippet.includes('microlink.logo('))
    ).toBe(false)
  })
})
