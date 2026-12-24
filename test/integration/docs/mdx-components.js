import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { FRONTMATTER, loadGatsbyMdxCompiler } from '../../utils/gatsby-mdx'
import { SRC, relative } from '../../utils/jsx-source'

const COMPILE_ALL_TIMEOUT_MS = 30_000

const MISSING_REFERENCE = /_missingMdxReference\("([^"]+)"/g

const PROVIDER_MAP = /const ScopedComponents = \{([^}]*)\}/

const providedComponents = () => {
  const source = fs.readFileSync(
    path.join(SRC, 'components/markdown/index.js'),
    'utf8'
  )
  return source
    .match(PROVIDER_MAP)[1]
    .split(',')
    .map(name => name.trim())
    .filter(Boolean)
}

const isContent = file => /\.mdx?$/.test(file)

const contentFiles = () =>
  fs
    .readdirSync(SRC, { recursive: true })
    .filter(isContent)
    .map(file => path.join(SRC, file))

const undefinedComponents = async (compile, source, provided) => {
  const body = source.replace(FRONTMATTER, '')
  const compiled = String(
    await compile(body, { providerImportSource: '@mdx-js/react' })
  )
  return [...compiled.matchAll(MISSING_REFERENCE)]
    .map(([, name]) => name)
    .filter(name => !provided.includes(name))
}

describe('markdown components', () => {
  test('a component neither imported nor provided is reported', async () => {
    const { compile } = await loadGatsbyMdxCompiler()
    const source = "<Link href='/a'>a</Link> <H2>b</H2>"

    expect(await undefinedComponents(compile, source, ['H2'])).toEqual(['Link'])
  })

  test('frontmatter is not read as content', async () => {
    const { compile } = await loadGatsbyMdxCompiler()
    const source = "---\ntitle: '<Foo />'\n---\n\ntext"

    expect(await undefinedComponents(compile, source, [])).toEqual([])
  })

  test('markdown and MDX files are checked', () => {
    expect(['a.md', 'a.mdx', 'a.js'].filter(isContent)).toEqual([
      'a.md',
      'a.mdx'
    ])
    expect(contentFiles()).toContain(
      path.join(SRC, 'content/docs/guides/search/index.md')
    )
  })

  test(
    'every component in a content file is imported or provided',
    async () => {
      const { compile } = await loadGatsbyMdxCompiler()
      const provided = providedComponents()

      const offences = await Promise.all(
        contentFiles().map(async file => {
          const source = fs.readFileSync(file, 'utf8')
          const names = await undefinedComponents(compile, source, provided)
          return names.map(name => `${relative(file)} <${name}>`)
        })
      )

      expect(offences.flat()).toEqual([])
    },
    COMPILE_ALL_TIMEOUT_MS
  )
})
