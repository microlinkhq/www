import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const PAGE = 'src/pages/pdf.js'
const SECTIONS = 'src/components/pages/pdf'

const read = file => fs.readFileSync(file, 'utf8').replace(/\s+/g, ' ')

const page = read(PAGE)

const files = [
  PAGE,
  ...fs
    .readdirSync(SECTIONS, { recursive: true })
    .filter(file => file.endsWith('.js') && !file.startsWith('lang'))
    .map(file => `${SECTIONS}/${file}`)
]

const filesSaying = pattern => files.filter(file => pattern.test(read(file)))

describe('pdf page', () => {
  test('the descriptions say the API converts a public URL, not raw HTML', () => {
    expect(page).toContain(
      'description={`Convert any public webpage URL to PDF with a single REST API call. Features custom margins, headless control, and edge caching. Free API key, $'
    )
    expect(page).toContain(
      "description: 'A developer-first API to convert any public webpage URL to a professional PDF document. Custom paper sizes, margins, orientation, and browser control across a global edge network.'"
    )
    expect(page).toContain(
      '{FREE_PLAN_REQUESTS_PER_DAY} requests/day.`} structured={{'
    )
    expect(page).not.toMatch(/HTML or|or HTML/)
  })

  test('the features caption ends the capacity sentence before the next one', () => {
    expect(page).toContain(
      'you don’t use. Spend more time building, less time configuring, with'
    )
    expect(page).not.toContain(
      'you don’t use our HTML to PDF service API lets you spend more'
    )
  })

  test('the features do not promise complete Puppeteer or Playwright control', () => {
    expect(page).toContain(
      "'Configure custom viewports, JavaScript execution, CSS injection, and page interaction natively before PDF generation.'"
    )
    expect(page).not.toMatch(/Puppeteer|Playwright/)
  })

  test('no section promises full browser control or any interaction', () => {
    expect(page).toContain("title: 'Headless Browser Control'")
    expect(read(`${SECTIONS}/capabilities.js`)).toContain(
      "title: 'Browser control', description: 'Inject CSS, execute JavaScript, click elements, scroll, and wait for selectors before PDF generation.'"
    )
    expect(filesSaying(/full (headless )?browser control/i)).toEqual([])
    expect(filesSaying(/any interaction/i)).toEqual([])
  })

  test('no section promises to convert any URL', () => {
    expect(read(`${SECTIONS}/hero/intro.js`)).toContain(
      'The PDF API for apps and AI agents. Any public URL, rendered in a real browser, returned as a print-ready PDF.'
    )
    expect(read(`${SECTIONS}/playground.js`)).toContain(
      'Our interactive website to PDF tool lets you test the PDF API instantly: paste any public URL, configure options, and download the result in real time.'
    )
    expect(filesSaying(/(turns|paste|convert) any URL/i)).toEqual([])
    expect(filesSaying(/any web content/i)).toEqual([])
  })

  test('the checks cover the page and every section it imports', () => {
    const imported = Array.from(
      page.matchAll(/from 'components\/pages\/pdf\/([\w-]+)'/g),
      ([, name]) =>
        [`${SECTIONS}/${name}.js`, `${SECTIONS}/${name}/index.js`].find(file =>
          fs.existsSync(file)
        )
    )
    expect(imported).toContain(`${SECTIONS}/hero/index.js`)
    expect(files).toEqual(
      expect.arrayContaining([PAGE, `${SECTIONS}/hero/intro.js`, ...imported])
    )
  })
})
