import { describe, expect, test } from 'vitest'

import { getArticleMeta } from '../../../src/helpers/article-meta'

const AUTHORS = [
  { key: 'kiko', name: 'Kiko Beats' },
  { key: 'ada', name: 'Ada' },
  { key: 'nameless' }
]

const getMeta = ({ frontmatter, ...props } = {}) =>
  getArticleMeta({
    pageFrontmatter: { title: 'Title', ...frontmatter },
    description: 'From the page context',
    siteName: 'Microlink',
    authorNodes: AUTHORS,
    ...props
  })

describe('getArticleMeta', () => {
  test('a doc page is prefixed with its section', () => {
    expect(getMeta({ isDocPage: true, activeRouteName: 'API' })).toMatchObject({
      name: 'Microlink Docs',
      title: 'Microlink API: Title',
      schemaType: 'TechArticle',
      authors: undefined
    })
  })

  test('a guide keeps its own title', () => {
    expect(
      getMeta({ isDocPage: true, activeRouteName: 'Guides' })
    ).toMatchObject({
      name: 'Microlink Guides',
      title: 'Title',
      schemaType: 'TechArticle'
    })
  })

  test('only doc pages replace a missing title with an empty one', () => {
    const frontmatter = { title: undefined }
    const titleOf = props => getMeta({ frontmatter, ...props }).title
    expect(titleOf({ isDocPage: true, activeRouteName: 'Guides' })).toBe('')
    expect(titleOf({ isDocPage: true, activeRouteName: 'SDK' })).toBe(
      'Microlink SDK: '
    )
    expect(titleOf({ isBlogPage: true })).toBeUndefined()
  })

  test('a blog post resolves known authors in frontmatter order', () => {
    expect(
      getMeta({
        isBlogPage: true,
        frontmatter: { authors: ['ada', 'unknown', 'nameless', 'kiko'] }
      })
    ).toMatchObject({
      name: 'Microlink Blog',
      title: 'Title',
      schemaType: 'Article',
      authors: ['Ada', 'Kiko Beats']
    })
  })

  test.each([undefined, null])('tolerates %s authors', empty => {
    expect(
      getMeta({ isBlogPage: true, frontmatter: { authors: empty } }).authors
    ).toEqual([])
    expect(
      getMeta({
        isBlogPage: true,
        frontmatter: { authors: ['kiko'] },
        authorNodes: empty
      }).authors
    ).toEqual([])
  })

  test.each([
    ['2024-01-01', '2025-01-01', '2024-01-01', '2025-01-01'],
    ['2024-01-01', 'nope', '2024-01-01', '2024-01-01'],
    ['2024-01-01', undefined, '2024-01-01', '2024-01-01'],
    ['nope', '2025-01-01', undefined, '2025-01-01'],
    [undefined, undefined, undefined, undefined]
  ])(
    'date %s edited %s is published %s and modified %s',
    (date, lastEdited, publishedDate, modifiedDate) => {
      const meta = getMeta({
        isBlogPage: true,
        frontmatter: { date },
        lastEdited
      })
      expect(meta.publishedDate).toBe(publishedDate)
      expect(meta.modifiedDate).toBe(modifiedDate)
    }
  )

  test('keeps other frontmatter but not its description', () => {
    expect(
      getMeta({
        isBlogPage: true,
        frontmatter: { image: '/card.png', description: 'From frontmatter' }
      })
    ).toMatchObject({
      image: '/card.png',
      description: 'From the page context'
    })
  })
})
