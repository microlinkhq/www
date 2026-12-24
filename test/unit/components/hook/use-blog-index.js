import { describe, expect, it, vi } from 'vitest'

import { useStaticQuery } from 'gatsby'
import { useBlogIndex } from '../../../../src/components/hook/use-blog-index'

vi.mock('gatsby', () => ({ useStaticQuery: vi.fn(), graphql: () => null }))

const post = (slug, date) => ({
  node: { fields: { slug }, frontmatter: { title: slug, date } }
})

const slugsFor = edges => {
  useStaticQuery.mockReturnValue({ allMdx: { edges } })
  return useBlogIndex().map(({ slug }) => slug)
}

describe('useBlogIndex', () => {
  const older = post('/blog/a-older', '2026-12-02')
  const detach = post('/blog/introducing-detach', '2026-12-03')
  const pdf = post('/blog/best-html-to-pdf-apis', '2026-12-03')
  const expected = [
    '/blog/best-html-to-pdf-apis',
    '/blog/introducing-detach',
    '/blog/a-older'
  ]

  it('lists posts of the same date in slug order, however they arrive', () => {
    expect(slugsFor([older, detach, pdf])).toEqual(expected)
    expect(slugsFor([pdf, older, detach])).toEqual(expected)
  })
})
