import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const page = fs.readFileSync(
  path.join(process.cwd(), 'src/pages/pdf.js'),
  'utf8'
)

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
})
