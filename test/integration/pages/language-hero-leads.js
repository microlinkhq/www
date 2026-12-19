import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { MAX_LENGTH, MIN_LENGTH } from '../../utils/meta-description'

const read = file => fs.readFileSync(file, 'utf8')

const metaDescription = file => {
  const match = read(file).match(/description:\s*'([^']+)'/)
  return match ? match[1] : ''
}

const LANG_CONFIG_ROOT = 'src/components/pages'

const langConfigFiles = () =>
  fs
    .readdirSync(LANG_CONFIG_ROOT, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .flatMap(entry => {
      const dir = path.join(LANG_CONFIG_ROOT, entry.name, 'lang', 'config')
      if (!fs.existsSync(dir)) return []
      return fs
        .readdirSync(dir)
        .filter(file => file.endsWith('.js'))
        .map(file => path.join(dir, file))
    })
    .sort()

const LEADS = [
  [
    'src/components/pages/html/lang/config/go.js',
    'The rendered HTML API for Go apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'src/components/pages/html/lang/config/nodejs.js',
    'The rendered HTML API for Node.js apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'src/components/pages/html/lang/config/php.js',
    'The rendered HTML API for PHP apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'src/components/pages/html/lang/config/python.js',
    'The rendered HTML API for Python apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'src/components/pages/html/lang/config/ruby.js',
    'The rendered HTML API for Ruby apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'src/components/pages/markdown/lang/config/go.js',
    'The Markdown API for Go apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'src/components/pages/markdown/lang/config/nodejs.js',
    'The Markdown API for Node.js apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No Puppeteer, no readability pipeline, no browser to maintain.'
  ],
  [
    'src/components/pages/markdown/lang/config/php.js',
    'The Markdown API for PHP apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'src/components/pages/markdown/lang/config/python.js',
    'The Markdown API for Python apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No Playwright, no readability pipeline, no browser to maintain.'
  ],
  [
    'src/components/pages/markdown/lang/config/ruby.js',
    'The Markdown API for Ruby apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'src/components/pages/metadata/lang/config/go.js',
    'The metadata API for Go apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'src/components/pages/metadata/lang/config/nodejs.js',
    'The metadata API for Node.js apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'src/components/pages/metadata/lang/config/php.js',
    'The metadata API for PHP apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'src/components/pages/metadata/lang/config/python.js',
    'The metadata API for Python apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'src/components/pages/metadata/lang/config/ruby.js',
    'The metadata API for Ruby apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'src/components/pages/pdf/lang/config/go.js',
    'The PDF API for Go apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No chromedp, no Chrome binary in your image, no servers to maintain.'
  ],
  [
    'src/components/pages/pdf/lang/config/nodejs.js',
    'The PDF API for Node.js apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No Puppeteer, no Chromium, no servers to maintain.'
  ],
  [
    'src/components/pages/pdf/lang/config/php.js',
    'The PDF API for PHP apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No dompdf, no headless Chrome, no servers to maintain.'
  ],
  [
    'src/components/pages/pdf/lang/config/python.js',
    'The PDF API for Python apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No wkhtmltopdf, no headless Chrome, no servers to maintain.'
  ],
  [
    'src/components/pages/pdf/lang/config/ruby.js',
    'The PDF API for Ruby apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No wkhtmltopdf binary, no Chrome in your slug, no servers to maintain.'
  ],
  [
    'src/components/pages/screenshot/lang/config/go.js',
    'The screenshot API for Go apps and AI agents. Any URL, captured with one HTTP request. No chromedp, no Chrome binary next to your binary, no servers to maintain.'
  ],
  [
    'src/components/pages/screenshot/lang/config/nodejs.js',
    'The screenshot API for Node.js apps and AI agents. Any URL, captured with one HTTP request. No Puppeteer, no Chromium, no servers to maintain.'
  ],
  [
    'src/components/pages/screenshot/lang/config/php.js',
    'The screenshot API for PHP apps and AI agents. Any URL, captured with one HTTP request. No headless Chrome, no extensions to compile, no servers to maintain.'
  ],
  [
    'src/components/pages/screenshot/lang/config/python.js',
    'The screenshot API for Python apps and AI agents. Any URL, captured with one HTTP request. No Selenium, no headless Chrome, no servers to maintain.'
  ],
  [
    'src/components/pages/screenshot/lang/config/ruby.js',
    'The screenshot API for Ruby apps and AI agents. Any URL, captured with one HTTP request. No Selenium, no ChromeDriver, no servers to maintain.'
  ]
]

test('every language landing config is in the hero lead list', () => {
  expect(langConfigFiles()).toEqual(LEADS.map(([file]) => file).sort())
})

test.each(LEADS)(
  '%s states the API, who it is for, and what a URL comes back as',
  (file, lead) => {
    expect(read(file)).toContain(lead)
  }
)

const PDF_LANG_CONFIGS = LEADS.map(([file]) => file).filter(file =>
  file.includes('/pdf/lang/config/')
)

const ANY_URL = /any URL/i

const ANY_URL_CASES = ['any URL', 'Any URL', 'ANY URL']

test.each(PDF_LANG_CONFIGS)('%s promises a public URL, not any URL', file => {
  const source = read(file)
  expect(source).toMatch(/public URL/)
  expect(source).not.toMatch(ANY_URL)
})

test.each(PDF_LANG_CONFIGS)(
  '%s meta description stays within 70 to 160 characters',
  file => {
    const description = metaDescription(file)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  }
)

test('the public URL check names every casing it rejects', () => {
  expect(ANY_URL_CASES).toEqual(['any URL', 'Any URL', 'ANY URL'])
})

test.each(ANY_URL_CASES)('the public URL check rejects %s', phrase => {
  expect(phrase).toMatch(ANY_URL)
})
