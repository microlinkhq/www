import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { read } from '../../utils/read-source'

const OSS_PATH = path.join(process.cwd(), 'data/oss.json')
const ossData = fs.existsSync(OSS_PATH)
  ? JSON.parse(fs.readFileSync(OSS_PATH, 'utf8'))
  : null
const OSS_NAMES = new Set((ossData ?? []).map(({ name }) => name))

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

  test.skipIf(!ossData)('every repo slug exists in data/oss.json', () => {
    const slugs = new Set(
      PAGES.flatMap(page => repoSlugs(read(page))).concat(
        repoSlugs(read(HOME_SECTION))
      )
    )
    for (const slug of slugs) {
      expect(OSS_NAMES.has(slug), `${slug} missing from data/oss.json`).toBe(
        true
      )
    }
    expect(Math.floor(ossData.length / 10) * 10).toBeGreaterThanOrEqual(50)
  })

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
