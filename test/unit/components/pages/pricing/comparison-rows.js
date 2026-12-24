import { describe, expect, test } from 'vitest'

import { comparisonRows } from '../../../../../src/components/pages/pricing/comparison-rows'
import { INDIA_PLAN, DEFAULT_PLAN } from '../../../../../src/helpers/pro-plans'

const valuesOf = (entryPlan, label) =>
  comparisonRows(entryPlan).find(row => row.label === label).values

describe.each([DEFAULT_PLAN, INDIA_PLAN])(
  'the comparison table opening on $name',
  entryPlan => {
    test.each([
      [
        'Request timeout',
        ['30 seconds', '30 to 90 seconds', 'Up to 90 seconds', 'Custom']
      ],
      [
        'Function timeout',
        ['10 seconds', '30 to 90 seconds', 'Up to 90 seconds', 'Custom']
      ],
      [
        'Maximum cache TTL',
        ['7 days', '7 to 14 days', 'Up to 14 days', 'Custom']
      ]
    ])('states the %s of each column', (label, values) => {
      expect(valuesOf(entryPlan, label)).toEqual(values)
    })
  }
)
