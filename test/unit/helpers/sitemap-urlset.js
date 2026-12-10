import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'

import {
  SITEMAP_FILE,
  listSitemapChunks,
  mergeSitemapChunks,
  writeSitemapUrlset
} from '../../../src/helpers/sitemap-urlset'

const URLSET_OPEN_TAG =
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'

const urlEntry = (loc, lastmod) =>
  `<url><loc>https://microlink.io${loc}</loc><lastmod>${lastmod}</lastmod></url>`

const chunk = (...entries) =>
  `<?xml version="1.0" encoding="UTF-8"?>${URLSET_OPEN_TAG}${entries.join(
    ''
  )}</urlset>`

const SITEMAP_INDEX =
  '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://microlink.io/sitemap-0.xml</loc></sitemap></sitemapindex>'

describe('mergeSitemapChunks', () => {
  test('keeps every url with its lastmod in one urlset', () => {
    const xml = mergeSitemapChunks([
      chunk(
        urlEntry('/', '2026-12-01T00:00:00.000Z'),
        urlEntry('/pricing', '2026-11-02T00:00:00.000Z')
      ),
      chunk(urlEntry('/docs', '2026-10-03T00:00:00.000Z'))
    ])

    expect(xml).toBe(
      chunk(
        urlEntry('/', '2026-12-01T00:00:00.000Z'),
        urlEntry('/pricing', '2026-11-02T00:00:00.000Z'),
        urlEntry('/docs', '2026-10-03T00:00:00.000Z')
      )
    )
  })

  test('fails when there is nothing to merge', () => {
    expect(() => mergeSitemapChunks([])).toThrow('no sitemap chunks to merge')
  })

  test('fails past the 50,000 url limit of one sitemap', () => {
    const entries = Array.from({ length: 50001 }, (_, index) =>
      urlEntry(`/${index}`, '2026-12-01T00:00:00.000Z')
    )
    expect(() => mergeSitemapChunks([chunk(...entries)])).toThrow(
      '50001 urls exceed the 50000 sitemap limit'
    )
  })
})

describe('writeSitemapUrlset', () => {
  let publicDir

  afterEach(() => rmSync(publicDir, { recursive: true, force: true }))

  test('writes sitemap.xml from the numbered chunks, never the index', () => {
    publicDir = mkdtempSync(path.join(tmpdir(), 'sitemap-urlset-'))
    writeFileSync(path.join(publicDir, 'sitemap-index.xml'), SITEMAP_INDEX)
    writeFileSync(
      path.join(publicDir, 'sitemap-10.xml'),
      chunk(urlEntry('/last', '2026-12-03T00:00:00.000Z'))
    )
    writeFileSync(
      path.join(publicDir, 'sitemap-2.xml'),
      chunk(urlEntry('/first', '2026-12-02T00:00:00.000Z'))
    )

    expect(listSitemapChunks(publicDir)).toEqual([
      'sitemap-2.xml',
      'sitemap-10.xml'
    ])
    expect(writeSitemapUrlset(publicDir)).toBe(2)
    expect(readFileSync(path.join(publicDir, SITEMAP_FILE), 'utf8')).toBe(
      chunk(
        urlEntry('/first', '2026-12-02T00:00:00.000Z'),
        urlEntry('/last', '2026-12-03T00:00:00.000Z')
      )
    )
  })
})
