import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

import { MAX_URLS } from '../../src/components/patterns/Tools/bulk/url-list'

const PDF_EXTENSION_LIMIT = 100
const SCREENSHOT_EXTENSION_LIMIT = 50

const COPY = [
  ['src/components/patterns/Tools/toolCatalog.js', [MAX_URLS]],
  [
    'src/pages/tools/website-screenshot/bulk.js',
    [MAX_URLS, SCREENSHOT_EXTENSION_LIMIT]
  ],
  ['src/pages/tools/website-to-pdf/bulk.js', [MAX_URLS, PDF_EXTENSION_LIMIT]],
  ['src/pages/tools/website-to-pdf/index.js', [MAX_URLS, PDF_EXTENSION_LIMIT]],
  [
    'src/components/patterns/ChromeExtensionBanner/ChromeExtensionBanner.js',
    [SCREENSHOT_EXTENSION_LIMIT, PDF_EXTENSION_LIMIT]
  ],
  [
    'src/components/patterns/ExtensionStory/extensions.js',
    [SCREENSHOT_EXTENSION_LIMIT, PDF_EXTENSION_LIMIT]
  ],
  ['src/pages/extensions/chrome/website-pdf.js', [PDF_EXTENSION_LIMIT]],
  [
    'src/pages/extensions/chrome/website-screenshot.js',
    [SCREENSHOT_EXTENSION_LIMIT]
  ]
]

const OTHER_COUNTS = [
  'src/components/pages/scraperapi/shared.js',
  'src/components/pages/sdk/mockups.js',
  'src/components/pages/use-cases/website-screenshot/traffic-spikes.js',
  'src/components/patterns/Tools/SitemapPreview.js',
  'src/pages/benchmarks/screenshot-api.js'
]

const BATCH_SIZE = /\b(\d+)(?:&nbsp;|\s)+(?:URLs|links)\b/g

const countsIn = file => [...fs.readFileSync(file, 'utf8').matchAll(BATCH_SIZE)]

test('every file that names a number of URLs is checked here or unrelated', () => {
  const named = fs
    .readdirSync('src', { recursive: true })
    .filter(file => file.endsWith('.js'))
    .map(file => path.posix.join('src', file))
    .filter(file => countsIn(file).length > 0)

  expect(named.sort()).toEqual(
    [...COPY.map(([file]) => file), ...OTHER_COUNTS].sort()
  )
})

test.each(COPY)(
  '%s promises the batch size the tool accepts',
  (file, limits) => {
    const promised = countsIn(file).map(([, size]) => Number(size))
    expect([...new Set(promised)].sort()).toEqual([...limits].sort())
  }
)
