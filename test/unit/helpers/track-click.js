import { afterEach, expect, test, vi } from 'vitest'

import { trackClick } from '../../../src/helpers/track-click'

afterEach(() => vi.unstubAllGlobals())

test('a click reaches Google Analytics as one event that carries its name and place', () => {
  const gtag = vi.fn()
  vi.stubGlobal('window', { gtag })
  trackClick('/tools/website-to-pdf/bulk', 'Tool Variants')
  trackClick('Final CTA · Get started free', 'Home')
  expect(gtag.mock.calls).toEqual([
    [
      'event',
      'ui_click',
      { name: '/tools/website-to-pdf/bulk', location: 'Tool Variants' }
    ],
    [
      'event',
      'ui_click',
      { name: 'Final CTA · Get started free', location: 'Home' }
    ]
  ])
})
