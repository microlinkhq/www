import { isValidElement } from 'react'
import { expect, test } from 'vitest'

import { MAX_LENGTH, MIN_LENGTH } from '../../utils/meta-description'
import toPlainText from '../../../src/components/patterns/Faq/to-plain-text'

const CONFIGS = Object.fromEntries(
  Object.entries(
    import.meta.glob('../../../src/components/pages/*/lang/config/*.js', {
      eager: true,
      import: 'default'
    })
  ).map(([file, config]) => [
    file.replace(/^.*\/pages\/(.+)\/lang\/config\/(.+)\.js$/, '$1/$2'),
    config
  ])
)

const allText = node =>
  isValidElement(node) || typeof node !== 'object'
    ? toPlainText(node)
    : Object.values(node).map(allText).join('\n')

const LEADS = [
  [
    'html/go',
    'The rendered HTML API for Go apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'html/nodejs',
    'The rendered HTML API for Node.js apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'html/php',
    'The rendered HTML API for PHP apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'html/python',
    'The rendered HTML API for Python apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'html/ruby',
    'The rendered HTML API for Ruby apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.'
  ],
  [
    'markdown/go',
    'The Markdown API for Go apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'markdown/nodejs',
    'The Markdown API for Node.js apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No Puppeteer, no readability pipeline, no browser to maintain.'
  ],
  [
    'markdown/php',
    'The Markdown API for PHP apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'markdown/python',
    'The Markdown API for Python apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No Playwright, no readability pipeline, no browser to maintain.'
  ],
  [
    'markdown/ruby',
    'The Markdown API for Ruby apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.'
  ],
  [
    'metadata/go',
    'The metadata API for Go apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'metadata/nodejs',
    'The metadata API for Node.js apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'metadata/php',
    'The metadata API for PHP apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'metadata/python',
    'The metadata API for Python apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'metadata/ruby',
    'The metadata API for Ruby apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.'
  ],
  [
    'pdf/go',
    'The PDF API for Go apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No chromedp, no Chrome binary in your image, no servers to maintain.'
  ],
  [
    'pdf/nodejs',
    'The PDF API for Node.js apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No Puppeteer, no Chromium, no servers to maintain.'
  ],
  [
    'pdf/php',
    'The PDF API for PHP apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No dompdf, no headless Chrome, no servers to maintain.'
  ],
  [
    'pdf/python',
    'The PDF API for Python apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No wkhtmltopdf, no headless Chrome, no servers to maintain.'
  ],
  [
    'pdf/ruby',
    'The PDF API for Ruby apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No wkhtmltopdf binary, no Chrome in your slug, no servers to maintain.'
  ],
  [
    'screenshot/go',
    'The screenshot API for Go apps and AI agents. Any URL, captured with one HTTP request. No chromedp, no Chrome binary next to your binary, no servers to maintain.'
  ],
  [
    'screenshot/nodejs',
    'The screenshot API for Node.js apps and AI agents. Any URL, captured with one HTTP request. No Puppeteer, no Chromium, no servers to maintain.'
  ],
  [
    'screenshot/php',
    'The screenshot API for PHP apps and AI agents. Any URL, captured with one HTTP request. No headless Chrome, no extensions to compile, no servers to maintain.'
  ],
  [
    'screenshot/python',
    'The screenshot API for Python apps and AI agents. Any URL, captured with one HTTP request. No Selenium, no headless Chrome, no servers to maintain.'
  ],
  [
    'screenshot/ruby',
    'The screenshot API for Ruby apps and AI agents. Any URL, captured with one HTTP request. No Selenium, no ChromeDriver, no servers to maintain.'
  ]
]

test('every language landing is in the hero lead list', () => {
  expect(Object.keys(CONFIGS).sort()).toEqual(LEADS.map(([id]) => id).sort())
})

test.each(LEADS)(
  '%s states the API, who it is for, and what a URL comes back as',
  (id, lead) => {
    expect(CONFIGS[id].hero.subtitle).toBe(lead)
  }
)

const PDF_LANDINGS = LEADS.map(([id]) => id).filter(id => id.startsWith('pdf/'))

const PDF_META_DESCRIPTIONS = [
  [
    'pdf/go',
    'Convert any public URL to a pixel-perfect PDF in Go with one HTTP request. No chromedp, no Chrome binary to install. Works with net/http, Gin, Echo and Chi.'
  ],
  [
    'pdf/nodejs',
    'Convert any public URL to a pixel-perfect PDF in Node.js with microlink.io: three lines, no Puppeteer, no Chromium. Works on serverless and edge.'
  ],
  [
    'pdf/php',
    'Convert any public URL to a pixel-perfect PDF in PHP with one HTTP request. No dompdf, no wkhtmltopdf. Works with Laravel, Symfony and WordPress.'
  ],
  [
    'pdf/python',
    'Convert any public URL to a pixel-perfect PDF in Python with one HTTP request. No wkhtmltopdf, no headless Chrome. Works with Django, Flask and FastAPI.'
  ],
  [
    'pdf/ruby',
    'Convert any public URL to a pixel-perfect PDF in Ruby with one HTTP request. No wkhtmltopdf, no wicked_pdf. Works with Rails, Sinatra and Sidekiq.'
  ]
]

test.each(PDF_LANDINGS)('%s promises a public URL, not any URL', id => {
  const text = allText(CONFIGS[id])
  expect(text).toMatch(/public URL/)
  expect(text).not.toMatch(/any URL/i)
})

test('every PDF language landing has a locked meta description', () => {
  expect(PDF_META_DESCRIPTIONS.map(([id]) => id)).toEqual(PDF_LANDINGS)
})

test.each(PDF_META_DESCRIPTIONS)(
  '%s meta description stays the public URL copy',
  (id, description) => {
    expect(CONFIGS[id].meta.description).toBe(description)
    expect(description.length).toBeGreaterThanOrEqual(MIN_LENGTH)
    expect(description.length).toBeLessThanOrEqual(MAX_LENGTH)
  }
)
