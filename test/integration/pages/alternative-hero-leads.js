import fs from 'node:fs'
import { expect, test } from 'vitest'

const JSX_ENTITIES = [
  [/\{' '\}/g, ' '],
  [/&nbsp;/g, ' '],
  [/&times;/g, '×'],
  [/&#8209;/g, '-']
]

const read = file =>
  JSX_ENTITIES.reduce(
    (source, [pattern, replacement]) => source.replace(pattern, replacement),
    fs.readFileSync(file, 'utf8')
  ).replace(/\s+/g, ' ')

const LEADS = [
  [
    'src/components/pages/screenshotapi/hero.js',
    'Screenshots {SPEED.averageRatio}× faster on average than ScreenshotAPI in our benchmark, plus metadata, link previews, and remote JS under the same key.'
  ],
  [
    'src/components/pages/screenshotmachine/hero.js',
    'One API for apps and AI agents: screenshots {SPEED.averageRatio}× faster on average than Screenshot Machine, plus metadata, link previews, and remote JS.'
  ],
  [
    'src/components/pages/screenshotone/hero.js',
    'Screenshots, PDFs, and metadata from one API, {SPEED.averageRatio}× faster on average than ScreenshotOne in our benchmark.'
  ],
  [
    'src/components/pages/serpapi/shared.js',
    'Microlink Search gives apps and AI agents Google results as JSON across ten surfaces, from web to patents. Each search is one request against a monthly quota, with no hourly tier.'
  ]
]

test.each(LEADS)(
  '%s leads with what the reader gets and keeps the competitor fact',
  (file, lead) => {
    expect(read(file)).toContain(lead)
  }
)
