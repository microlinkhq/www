import { describe, expect, test } from 'vitest'

import {
  currentVariantOf,
  variantMatcher,
  variantsOf
} from '../../../src/helpers/tool-variants'

const hrefsOf = pathname => variantsOf(pathname).map(({ href }) => href)

describe('tool variants', () => {
  test.each([
    ['/tools/website-to-pdf', '/tools/website-to-pdf/bulk'],
    ['/tools/website-screenshot/animated', '/tools/website-screenshot/bulk'],
    ['/tools/sharing-debugger', '/tools/linkedin-post-inspector'],
    ['/tools/phone-number-extractor', '/tools/email-extractor']
  ])('%s and %s are versions of one tool', (one, other) => {
    expect(hrefsOf(one)).toContain(other)
    expect(hrefsOf(other)).toEqual(hrefsOf(one))
  })

  test.each(['/', '/tools', '/tools/sitemap', '/tools/website-to-pdf/other'])(
    '%s has no versions',
    pathname => {
      expect(variantsOf(pathname)).toEqual([])
      expect(currentVariantOf(pathname)).toBeUndefined()
    }
  )

  test('a trailing slash names the same version', () => {
    expect(currentVariantOf('/tools/website-to-pdf/bulk/')).toBe(
      '/tools/website-to-pdf/bulk'
    )
  })

  test.each([
    ['/tools/website-to-pdf', true],
    ['/tools/website-to-pdf/bulk', true],
    ['/tools/website-to-pdf/bulk/', true],
    ['/tools/website-screenshot/bulk', false],
    ['/tools', false],
    ['/', false]
  ])('the PDF menu entry is active on %s: %s', (pathname, active) => {
    const matches = variantMatcher('/tools/website-to-pdf')
    expect(matches({ location: { pathname } })).toBe(active)
  })
})
