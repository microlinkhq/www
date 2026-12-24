import { describe, expect, test } from 'vitest'

import { createPageDates } from '../../../../src/helpers/git/date'

const pageDates = createPageDates({
  modified: {
    'src/pages/pricing.js': '2024-03-02T00:00:00.000Z',
    'src/content/docs/api.md': 'soon',
    'src/pages/terms.js': '2018-08-20T00:00:00.000Z',
    'src/content/terms.md': '2026-10-30T00:00:00.000Z',
    'src/pages/about.js': '2026-12-03T00:00:00.000Z',
    'src/content/about.md': '2025-10-30T00:00:00.000Z',
    'src/pages/404.js': '2024-03-02T00:00:00.000Z',
    'src/pages/500.js': '2024-03-02T00:00:00.000Z',
    'src/content/blog/500.md': '2024-03-02T00:00:00.000Z',
    'src/content/404-errors.md': '2024-03-02T00:00:00.000Z'
  },
  created: {
    'src/pages/index.js': '2020-01-01T00:00:00.000Z',
    'src/pages/builder.js': '2026-06-22T00:00:00.000Z',
    'src/pages/builder/index.js': '2026-06-09T00:00:00.000Z'
  }
})

describe('page dates', () => {
  test('reads the dates of the file behind a page', () => {
    expect(pageDates('/pricing/').modifiedDate).toBe('2024-03-02T00:00:00.000Z')
    expect(pageDates('/').publishedDate).toBe('2020-01-01T00:00:00.000Z')
  })

  test('a page that moved keeps its first date and reports its last change', () => {
    expect(pageDates('/terms').modifiedDate).toBe('2026-10-30T00:00:00.000Z')
    expect(pageDates('/about').modifiedDate).toBe('2026-12-03T00:00:00.000Z')
    expect(pageDates('/builder').publishedDate).toBe('2026-06-09T00:00:00.000Z')
  })

  test.each(['/missing', '/docs/api'])('%s has no dates', pathname => {
    expect(pageDates(pathname)).toBeUndefined()
  })

  test.each(['/404', '/404/', '/500', '/500/'])(
    'the error page %s has no dates, since any URL can serve it',
    pathname => {
      expect(pageDates(pathname)).toBeUndefined()
    }
  )

  test.each(['/404-errors', '/blog/500'])(
    '%s only looks like an error page, so it keeps its dates',
    pathname => {
      expect(pageDates(pathname)).toBeDefined()
    }
  )
})
