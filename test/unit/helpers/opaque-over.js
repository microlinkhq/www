import { expect, test } from 'vitest'

import { opaqueOver } from 'helpers/opaque-over'

test('a translucent color blends over its backdrop', () => {
  expect(opaqueOver('#00000080', '#FFFFFF')).toBe('#808080')
  expect(opaqueOver('#123456', '#FFFFFF')).toBe('#123456')
})
