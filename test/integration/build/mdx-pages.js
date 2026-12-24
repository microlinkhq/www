import { createRequire } from 'node:module'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const require = createRequire(import.meta.url)

const MDX_PAGES = require.resolve(path.resolve('src/build/mdx-pages.js'))
const GIT = require.resolve(path.resolve('src/helpers/git'))

const STAMP = '2026-01-02T03:04:05.000Z'

let root
let branchName

const write = (relativePath, content) => {
  const file = path.join(root, relativePath)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
  return file
}

const mdx = ({ slug, source = 'content', frontmatter = {}, file }) => ({
  id: slug,
  internal: {
    contentFilePath: write(
      file || `src/content${slug.replace(/\/$/, '')}.md`,
      `content of ${slug}`
    )
  },
  fields: { slug },
  parent: { sourceInstanceName: source },
  description: 'excerpt',
  frontmatter
})

const loadMdxPages = () => {
  delete require.cache[MDX_PAGES]
  return require(MDX_PAGES)
}

const build = async nodes => {
  const pages = []
  await loadMdxPages().createMarkdownPages({
    graphql: async () => ({
      data: { allMdx: { edges: nodes.map(node => ({ node })) } }
    }),
    createPage: page => pages.push(page)
  })
  return pages
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'mdx-pages-'))
  branchName = vi.fn(async () => 'a-branch')
  require.cache[GIT] = {
    exports: { branchName, getLastModifiedDate: async () => STAMP }
  }
  vi.spyOn(process, 'cwd').mockReturnValue(root)
})

afterEach(() => {
  vi.restoreAllMocks()
  delete require.cache[GIT]
  delete require.cache[MDX_PAGES]
  fs.rmSync(root, { recursive: true, force: true })
})

describe('createMarkdownPages', () => {
  test('creates a content page from its MDX node', async () => {
    const node = mdx({
      slug: '/docs/api/',
      frontmatter: { description: 'own words' }
    })

    const [page] = await build([node])

    expect(page.path).toBe('/docs/api')
    expect(page.component).toBe(
      `${path.join(root, 'src/templates/index.js')}?__contentFilePath=${
        node.internal.contentFilePath
      }`
    )
    expect(page.context).toEqual({
      id: '/docs/api/',
      description: 'own words',
      frontmatter: { description: 'own words' },
      githubUrl:
        'https://github.com/microlinkhq/www/blob/a-branch/src/content/docs/api.md',
      lastEdited: STAMP,
      isBlogPage: false,
      isDocPage: true,
      isSkillPage: false,
      skillSlug: null,
      rawContent: undefined,
      slug: '/docs/api/'
    })
  })

  test('hands a content page the dates of its own file', async () => {
    const [stamped, unstamped] = await build([
      mdx({ slug: '/terms/' }),
      mdx({ slug: '/blog/a/' })
    ])

    expect(stamped.context.dates).toEqual({
      publishedDate: expect.stringMatching(/Z$/),
      modifiedDate: expect.stringMatching(/Z$/)
    })
    expect(unstamped.context.dates).toBeUndefined()
  })

  test('dates a root content page by its slash', async () => {
    const [root] = await build([mdx({ slug: '/' })])

    expect(root.context.dates).toBeDefined()
  })

  test('describes a page without a description with its excerpt', async () => {
    const [page] = await build([mdx({ slug: '/blog/a/' })])

    expect(page.context.description).toBe('excerpt')
    expect(page.context.isBlogPage).toBe(true)
    expect(page.context.isDocPage).toBe(false)
  })

  test('renders a skill page with the SKILL.md of the skills repo', async () => {
    write('data/skills-repo/demo/SKILL.md', 'from the skills repo')

    const [page] = await build([
      mdx({ slug: '/skills/demo/', source: 'skills-content' })
    ])

    expect(page.component).toBe(path.join(root, 'src/templates/skill.js'))
    expect(page.context).toMatchObject({
      isSkillPage: true,
      skillSlug: 'demo',
      rawContent: 'from the skills repo'
    })
  })

  test('renders a skill page missing from the skills repo from its node', async () => {
    const [page] = await build([
      mdx({ slug: '/skills/local/', source: 'skills-content' })
    ])

    expect(page.context.rawContent).toBe('content of /skills/local/')
  })

  test('skips fragments and files of other sources', async () => {
    const pages = await build([
      mdx({ slug: '/fragments/changelog/' }),
      mdx({ slug: '/readme/', source: 'pages' }),
      mdx({ slug: '/blog/a/' })
    ])

    expect(pages.map(page => page.path)).toEqual(['/blog/a'])
  })

  test('reads the git branch once for every page', async () => {
    await build([mdx({ slug: '/blog/a/' }), mdx({ slug: '/blog/b/' })])

    expect(branchName).toHaveBeenCalledOnce()
  })

  test('fails when the MDX nodes cannot be queried', async () => {
    const { createMarkdownPages } = loadMdxPages()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const errors = ['broken']

    await expect(
      createMarkdownPages({
        graphql: async () => ({ errors }),
        createPage: () => {}
      })
    ).rejects.toBe(errors)
  })
})
