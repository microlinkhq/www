import { describe, expect, test } from 'vitest'

import { USE_CASES } from '../../../src/helpers/integrations-manifest'
import { pageExists } from '../../../scripts/fetch-data/page-exists'

describe('use case guide links', () => {
  test('every use case points at a page that exists', () => {
    const missing = USE_CASES.filter(({ href }) => !pageExists(href))
    expect(missing).toEqual([])
  })
})
