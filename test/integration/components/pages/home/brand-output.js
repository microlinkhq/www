import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => readFileSync(path.join(process.cwd(), file), 'utf8')

describe('brand rendering', () => {
  test('the tool and the hero share one sections component, so they cannot drift', () => {
    const hero = read('src/components/pages/home/brand-output.js')
    const tool = read('src/components/pages/design-md/results.js')
    for (const source of [hero, tool]) {
      expect(source).toContain('<BrandSections')
      expect(source).toContain('copiedToast(toClipboard)')
      expect(source).not.toMatch(/<(Logo|Colors|Typography|Components|Layout) /)
      expect(source).not.toContain('useBrandFonts')
    }
  })

  test('the hero brand panel keeps the page URL and the panel height', () => {
    const hero = read('src/components/pages/home/output.js')
    expect(hero).toContain(
      '<BrandOutput brand={data.brand} url={fullUrl} maxHeight={PANEL_HEIGHT} />'
    )
  })
})
