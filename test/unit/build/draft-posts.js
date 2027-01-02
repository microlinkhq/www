import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const { draftPosts } = require('../../../src/build/draft-posts')

const post = (...fields) =>
  `---\ntitle: Post\n${fields.join('\n')}\n---\nBody\n`

const DRAFTS = {
  'plain.md': post('draft: true'),
  'capitalized.md': post('draft: True'),
  'upper.md': post('draft: TRUE'),
  'quoted.md': post("draft: 'true'"),
  'trailing-space.md': post('draft: true '),
  'trailing-comment.md': post('draft: true # measuring again'),
  'windows-lines.md': post('draft: true').replaceAll('\n', '\r\n'),
  'byte-order-mark.md': `\uFEFF${post('draft: true')}`,
  'language-label.md': post('draft: true').replace('---', '---yaml'),
  'component.mdx': post('draft: true'),
  'folder/index.md': post('draft: true')
}

const PUBLISHED = {
  'published.md': post(),
  'opted-out.md': post('draft: false'),
  'empty.md': post('draft:'),
  'mentioned-in-body.md': `${post()}draft: true\n`,
  'no-frontmatter.md': 'draft: true\n',
  'quoted-frontmatter.md': `Body\n${post('draft: true')}`,
  'empty-frontmatter.md': '---\n\n---\nBody\n',
  'notes.txt': post('draft: true'),
  'post.md.bak': post('draft: true')
}

describe('draftPosts', () => {
  let blogDir

  beforeAll(() => {
    blogDir = fs.mkdtempSync(path.join(os.tmpdir(), 'draft-posts-'))
    for (const [name, source] of Object.entries({ ...DRAFTS, ...PUBLISHED })) {
      const file = path.join(blogDir, name)
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, source)
    }
  })

  afterAll(() => fs.rmSync(blogDir, { recursive: true, force: true }))

  test('lists every way of writing a draft and nothing else', () => {
    expect(draftPosts(blogDir).sort()).toEqual(
      Object.keys(DRAFTS)
        .map(name => path.join(blogDir, name))
        .sort()
    )
  })
})
