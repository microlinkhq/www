import { describe, expect, test } from 'vitest'

import { generatedList } from '../../utils/generated-list'
import { read } from '../../utils/read-source'

const OSS_SNAPSHOT = 'test/utils/fixtures/oss-names.json'
const oss = generatedList({
  data: 'data/oss.json',
  key: 'name',
  snapshot: OSS_SNAPSHOT
})
const OSS_NAMES = new Set(oss.names)

const PAGES = [
  'src/pages/api.js',
  'src/pages/embed/index.js',
  'src/pages/screenshot.js',
  'src/pages/pdf.js',
  'src/pages/markdown.js',
  'src/pages/metadata.js',
  'src/pages/link-preview.js',
  'src/pages/html.js',
  'src/pages/function.js',
  'src/pages/text.js',
  'src/pages/media.js',
  'src/pages/file-conversion.js',
  'src/pages/brand.js',
  'src/pages/crawl.js',
  'src/pages/integrations/sdk.js',
  'src/pages/integrations/n8n.js'
]

const HOME_SECTION = 'src/components/pages/home/open-source.js'

const repoSlugs = source => {
  const match = source.match(/(?:const REPOS = |repos=\{)\[([^\]]+)\]/)
  return match ? [...match[1].matchAll(/'([^']+)'/g)].map(([, s]) => s) : []
}

describe('OpenSource pattern', () => {
  test.each(PAGES)('%s renders the shared section from repo slugs', page => {
    const source = read(page)
    expect(source).toContain(
      "import OpenSource, { getRepoStars } from 'components/patterns/OpenSource'"
    )
    expect(source).toMatch(/<OpenSource\n/)
    expect(source).toContain('repos={REPOS}')
    expect(source).toContain('accent={')
    expect(source).toContain('caption=')
    expect(
      repoSlugs(source).length,
      `${page} REPOS slug list`
    ).toBeGreaterThanOrEqual(3)
  })

  test('the home section names its repos where the scan can read them', () => {
    expect(repoSlugs(read(HOME_SECTION)).length).toBeGreaterThanOrEqual(3)
  })

  test('every repo slug on a page exists', () => {
    const slugs = new Set(
      PAGES.flatMap(page => repoSlugs(read(page))).concat(
        repoSlugs(read(HOME_SECTION))
      )
    )
    for (const slug of slugs) {
      expect(OSS_NAMES.has(slug), `${slug} missing from ${oss.source}`).toBe(
        true
      )
    }
    expect(Math.floor(OSS_NAMES.size / 10) * 10).toBeGreaterThanOrEqual(50)
  })

  test.skipIf(!oss.dropped)(
    'the committed repo list names only downloaded repos',
    () => {
      expect(oss.dropped, `remove these from ${OSS_SNAPSHOT}`).toEqual([])
    }
  )

  test.each(PAGES)('%s does not re-declare the pattern locally', page => {
    const source = read(page)
    for (const local of [
      'const OpenSource',
      'const RepoCard',
      'const RepoMeta',
      'const LanguageDot',
      'const GithubMarkPath',
      'const OSS_STARS_BY_NAME',
      'const COMPACT_NUMBER_FORMATTER',
      'languageColor',
      'Built on'
    ]) {
      expect(source, `${page} re-declares ${local}`).not.toContain(local)
    }
  })
})
