import { describe, expect, test } from 'vitest'

import { INDIA_REGION, regionFromTimeZone } from '../../../src/helpers/region'

describe('regionFromTimeZone', () => {
  test.each(['Asia/Kolkata', 'Asia/Calcutta'])('%s is India', timeZone => {
    expect(regionFromTimeZone(timeZone)).toBe(INDIA_REGION)
    expect(INDIA_REGION).toBe('IN')
  })

  test.each([
    'America/New_York',
    'Europe/Madrid',
    'Asia/Dhaka',
    'Asia/Karachi',
    'Asia/Colombo',
    'kolkata',
    '',
    undefined
  ])('%s has no region', timeZone => {
    expect(regionFromTimeZone(timeZone)).toBeUndefined()
  })
})
