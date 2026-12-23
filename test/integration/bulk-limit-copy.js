import fs from 'node:fs'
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
  ['src/pages/tools/website-to-pdf/index.js', [MAX_URLS, PDF_EXTENSION_LIMIT]]
]

const BATCH_SIZE = /\b(\d+)(?:&nbsp;|\s)+(?:URLs|links)\b/g

test.each(COPY)(
  '%s promises the batch size the tool accepts',
  (file, limits) => {
    const promised = [
      ...fs.readFileSync(file, 'utf8').matchAll(BATCH_SIZE)
    ].map(([, size]) => Number(size))
    expect([...new Set(promised)].sort()).toEqual([...limits].sort())
  }
)
