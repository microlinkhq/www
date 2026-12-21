import { describe, expect, test } from 'vitest'

import { USE_CASES } from '../../../src/helpers/integrations-manifest'
import { missingCheckedInPages } from '../../../scripts/fetch-data/page-exists'

describe('use case guide links', () => {
  test('every use case points at a page that exists', () => {
    expect(missingCheckedInPages(USE_CASES)).toEqual([])
  })
})
