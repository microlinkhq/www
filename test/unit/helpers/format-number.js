import { expect, test } from 'vitest'

import { pluralize } from '../../../src/helpers/format-number'

test.each([
  [0, '0 pages'],
  [1, '1 page'],
  [2, '2 pages'],
  [1234, '1,234 pages']
])('%i reads as %j', (count, text) => {
  expect(pluralize(count, 'page')).toBe(text)
})
