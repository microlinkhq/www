import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const PAGE = 'src/pages/pdf.js'
const SECTIONS = 'src/components/pages/pdf'

const read = file =>
  fs.readFileSync(path.join(process.cwd(), file), 'utf8').replace(/\s+/g, ' ')

const page = read(PAGE)

const files = [
  PAGE,
  ...fs
    .readdirSync(path.join(process.cwd(), SECTIONS), { recursive: true })
    .filter(file => file.endsWith('.js') && !file.startsWith('lang'))
    .map(file => `${SECTIONS}/${file}`)
]

const filesSaying = pattern => files.filter(file => pattern.test(read(file)))

describe('pdf page', () => {
  test('the descriptions say the API converts a public URL, not raw HTML', () => {
    expect(page).toContain(
      'description={`Convert any public webpage URL to PDF '
    )
    expect(page).toContain(
      'API to convert any public webpage URL to a professional PDF document. Custom paper sizes, margins, orientation, and browser control across'
    )
    expect(page).not.toMatch(/HTML or|or HTML/)
  })

  test('the features do not promise complete Puppeteer or Playwright control', () => {
    expect(page).toContain("'Configure custom viewports, JavaScript execution")
    expect(page).not.toMatch(/Puppeteer|Playwright/)
  })

  test('no section promises full browser control or any interaction', () => {
    expect(page).toContain("title: 'Headless Browser Control'")
    expect(read(`${SECTIONS}/capabilities.js`)).toContain(
      "title: 'Browser control', description: 'Inject CSS, execute JavaScript, click elements, scroll, and wait for selectors before PDF generation.'"
    )
    expect(read(`${SECTIONS}/hero/intro.js`)).toContain(
      'Convert web pages to PDF with browser control, custom formatting'
    )
    expect(filesSaying(/full (headless )?browser control/i)).toEqual([])
    expect(filesSaying(/any interaction/i)).toEqual([])
  })

  test('every section says the URL must be public', () => {
    expect(read(`${SECTIONS}/hero/intro.js`)).toContain(
      'turns any public URL into a professional PDF document'
    )
    expect(read(`${SECTIONS}/playground.js`)).toContain('paste any public URL')
    expect(read(`${SECTIONS}/product-information.js`)).toContain(
      'convert any public URL to PDF'
    )
    expect(filesSaying(/(turns|paste|convert) any URL/i)).toEqual([])
    expect(filesSaying(/any web content/i)).toEqual([])
  })

  test('the checks cover the page and every section it imports', () => {
    const imported = Array.from(
      page.matchAll(/from 'components\/pages\/pdf\/([\w-]+)'/g),
      ([, name]) =>
        [`${SECTIONS}/${name}.js`, `${SECTIONS}/${name}/index.js`].find(file =>
          fs.existsSync(path.join(process.cwd(), file))
        )
    )
    expect(imported).toContain(`${SECTIONS}/hero/index.js`)
    expect(files).toEqual(
      expect.arrayContaining([PAGE, `${SECTIONS}/hero/intro.js`, ...imported])
    )
  })
})
