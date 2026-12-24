import { describe, expect, test, vi } from 'vitest'

import {
  getCreatedFromPathname,
  getLastModifiedFromPathname
} from '../../../../src/helpers/git/date'

vi.mock('../../../../data/git-timestamps-modified.json', () => ({
  default: {
    'src/pages/pricing.js': '2024-03-02T00:00:00.000Z',
    'src/content/docs/api.md': 'soon',
    'src/pages/terms.js': '2018-08-20T00:00:00.000Z',
    'src/content/terms.md': '2026-10-30T00:00:00.000Z',
    'src/pages/about.js': '2026-12-03T00:00:00.000Z',
    'src/content/about.md': '2025-10-30T00:00:00.000Z'
  }
}))
vi.mock('../../../../data/git-timestamps-created.json', () => ({
  default: {
    'src/pages/index.js': '2020-01-01T00:00:00.000Z',
    'src/pages/builder.js': '2026-06-22T00:00:00.000Z',
    'src/pages/builder/index.js': '2026-06-09T00:00:00.000Z'
  }
}))

describe('git dates by pathname', () => {
  test('reads the date of the file behind a page', () => {
    expect(getLastModifiedFromPathname('/pricing/').toISOString()).toBe(
      '2024-03-02T00:00:00.000Z'
    )
    expect(getCreatedFromPathname('/').toISOString()).toBe(
      '2020-01-01T00:00:00.000Z'
    )
  })

  test('a page that moved keeps its first date and reports its last change', () => {
    expect(getLastModifiedFromPathname('/terms').toISOString()).toBe(
      '2026-10-30T00:00:00.000Z'
    )
    expect(getLastModifiedFromPathname('/about').toISOString()).toBe(
      '2026-12-03T00:00:00.000Z'
    )
    expect(getCreatedFromPathname('/builder').toISOString()).toBe(
      '2026-06-09T00:00:00.000Z'
    )
  })

  test.each(['/missing', '/docs/api'])('%s has no date', pathname => {
    expect(getLastModifiedFromPathname(pathname)).toBeUndefined()
    expect(getCreatedFromPathname(pathname)).toBeUndefined()
  })
})
