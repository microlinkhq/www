import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { productFromPath } from '../../../../src/helpers/dashboard-url'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const TOOL_PATH = '/tools/image-extractor'

describe('image extractor page', () => {
  test.each([
    'src/components/patterns/Tools/toolCatalog.js',
    'src/components/patterns/Toolbar/ToolbarLinks.js',
    'src/components/patterns/Footer/Footer.js',
    'src/components/pages/scraping/playground.js'
  ])('is linked from %s', file => {
    expect(read(file)).toMatch(
      new RegExp(`['"](https://microlink\\.io)?${TOOL_PATH}['"]`)
    )
  })

  test('sign-ups from it are attributed to extraction', () => {
    expect(productFromPath(TOOL_PATH)).toBe('extract')
  })

  test('loads the ZIP library only when it is needed', () => {
    const downloads = read(
      'src/components/pages/image-extractor/result/use-image-downloads.js'
    )
    expect(downloads).toMatch(/await import\('helpers\/zip-files'\)/)
    expect(downloads).not.toMatch(/from 'helpers\/zip-files'/)
    expect(read('src/helpers/image-extractor.js')).not.toMatch(/zip-files/)
  })
})
