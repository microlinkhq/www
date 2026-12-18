import fs from 'node:fs'
import { expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8').replace(/\s+/g, ' ')

const LEADS = [
  [
    'src/components/pages/html/shared.js',
    'The rendered HTML API for apps and AI agents. Any URL, rendered in a real browser, returned as the fully hydrated DOM.'
  ],
  [
    'src/components/pages/markdown/hero/intro.js',
    'The Markdown API for apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with about 80% fewer tokens than raw HTML.'
  ],
  [
    'src/components/pages/media/shared.js',
    'The media extraction API for apps and AI agents. Find the playable video or audio behind a URL, returned with its dimensions, duration and type.'
  ],
  [
    'src/components/pages/metadata/hero/intro.js',
    'The metadata API for apps and AI agents. Any URL, rendered in a real browser, returned as normalized JSON from Open Graph, JSON-LD and HTML.'
  ],
  [
    'src/components/pages/screenshot/hero/intro.js',
    'The screenshot API for apps and AI agents. Any URL, rendered in a real browser, returned as an image with ads and known cookie banners removed.'
  ],
  [
    'src/components/pages/text/shared.js',
    'The readable text API for apps and AI agents. Any URL, rendered in a real browser, returned as plain text without navigation, ads or boilerplate.'
  ],
  [
    'src/pages/link-preview.js',
    'The link preview API for apps and AI agents. Any URL returned as title, description, image, logo and brand palette, for your own markup.'
  ]
]

test.each(LEADS)(
  '%s states the API, who it is for, and what a URL comes back as',
  (file, lead) => {
    expect(read(file)).toContain(lead)
  }
)
