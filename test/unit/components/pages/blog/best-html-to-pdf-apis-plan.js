import { expect, test, vi } from 'vitest'

import { TOP_PLAN } from '../../../../../src/helpers/pro-plans'
import { MICROLINK_PLAN_NAME } from '../../../../../src/components/pages/blog/best-html-to-pdf-apis'

vi.mock('components/pages/docraptor/shared', async importOriginal => {
  const original = await importOriginal()
  return {
    ...original,
    PRICE_COMPARISON: {
      ...original.PRICE_COMPARISON,
      competitor: {
        ...original.PRICE_COMPARISON.competitor,
        quota: 500000
      }
    }
  }
})

test('the post compares the Microlink plan that covers the largest competitor volume', () => {
  expect(MICROLINK_PLAN_NAME).toBe(TOP_PLAN.name)
})
