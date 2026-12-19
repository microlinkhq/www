import fs from 'node:fs'
import { expect, test } from 'vitest'

const read = file =>
  fs
    .readFileSync(file, 'utf8')
    .replace(/\s*<br \/>\s*/g, ' ')
    .replace(/\s+/g, ' ')

const INDEX_LEAD = [
  'src/pages/tools.js',
  'Free tools for screenshots, PDFs, Markdown, embeds, videos and more. Each runs on the Microlink API, built for apps and AI agents.'
]

const TOOL_LEADS = [
  [
    'src/components/pages/sharing-debugger/hero/index.js',
    'Paste a URL. Preview how it appears on X, Facebook, LinkedIn, and every major network. Validate its Open Graph, Twitter Cards, JSON-LD, microdata, and RDFa.'
  ],
  [
    'src/pages/tools/url-to-markdown.js',
    'Paste a URL, get clean Markdown with its metadata. Ready for LLMs, RAG pipelines and AI agents.'
  ],
  [
    'src/pages/tools/website-to-pdf/index.js',
    'Paste a URL and get the page as a PDF, rendered in a real browser. Free, no login, on the same PDF API apps and AI agents call.'
  ],
  [
    'src/pages/tools/website-to-pdf/bulk.js',
    'Paste up to 25 URLs to batch convert them to PDF, and download every file in one ZIP.'
  ]
]

test('src/pages/tools.js opens with what the tools offer', () => {
  const [file, lead] = INDEX_LEAD
  expect(read(file)).toContain(lead)
})

test.each(TOOL_LEADS)(
  '%s opens with what a pasted URL returns',
  (file, lead) => {
    expect(read(file)).toContain(lead)
  }
)

test.each(TOOL_LEADS)('%s lead starts with pasting a URL', (_, lead) => {
  expect(lead).toMatch(/^Paste (a URL|up to \d+ URLs)/)
})
