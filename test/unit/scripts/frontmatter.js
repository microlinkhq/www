import { describe, expect, test } from 'vitest'

import { parseFrontmatter } from '../../../scripts/frontmatter.js'

const file = (...lines) => `---\n${lines.join('\n')}\n---\nBody\n---\n`

describe('parseFrontmatter', () => {
  test('reads single line fields and keeps the body', () => {
    const { data, content, frontmatter } = parseFrontmatter(
      file("title: 'A: post'", 'date: "2026-01-01"', 'isPro: true')
    )
    expect(data).toEqual({
      title: 'A: post',
      date: '2026-01-01',
      isPro: 'true'
    })
    expect(content).toBe('Body\n---\n')
    expect(frontmatter).toBe(
      'title: \'A: post\'\ndate: "2026-01-01"\nisPro: true'
    )
  })

  test('skips the lines it cannot read as one field', () => {
    const { data } = parseFrontmatter(
      file('authors:', '  - kiko', "title: 'It''s here'", 'image: /a.png')
    )
    expect(data).toEqual({ image: '/a.png' })
  })

  test('leaves a file without frontmatter whole', () => {
    expect(parseFrontmatter('# Title\n')).toEqual({
      data: {},
      content: '# Title\n'
    })
  })
})
