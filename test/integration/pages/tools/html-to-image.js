import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const TOOL_PATH = '/tools/html-to-image'

describe('html to image page', () => {
  test.each([
    'src/components/patterns/Tools/toolCatalog.js',
    'src/components/patterns/Toolbar/ToolbarLinks.js',
    'src/components/patterns/Footer/Footer.js',
    'src/pages/tools.js'
  ])('is linked from %s', file => {
    expect(read(file)).toMatch(
      new RegExp(`['"](https://microlink\\.io)?${TOOL_PATH}['"]`)
    )
  })

  test('the page file stays thin', () => {
    const page = read('src/pages/tools/html-to-image.js')
    expect(page).not.toMatch(/useState|useEffect|styled\(/)
  })
})
