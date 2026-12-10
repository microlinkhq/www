import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test } from 'vitest'

import {
  MAX_SITEMAP_BYTES,
  MAX_URLS_PER_SITEMAP,
  SITEMAP_FILE,
  SITEMAP_INDEX_FILE,
  listSitemapChunks,
  mergeSitemapChunks,
  writeSitemapUrlset
} from '../../../src/helpers/sitemap-urlset'

const URLSET_OPEN_TAG =
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'

const LASTMOD = '2026-12-01T00:00:00.000Z'

const urlEntry = (loc, lastmod = LASTMOD) =>
  `<url><loc>https://microlink.io${loc}</loc><lastmod>${lastmod}</lastmod></url>`

const chunk = (...entries) =>
  `<?xml version="1.0" encoding="UTF-8"?>${URLSET_OPEN_TAG}${entries.join(
    ''
  )}</urlset>`

const sitemapIndex = (...files) =>
  `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${files
    .map(file => `<sitemap><loc>https://microlink.io/${file}</loc></sitemap>`)
    .join('')}</sitemapindex>`

const urlEntries = length =>
  Array.from({ length }, (_, index) => urlEntry(`/${index}`))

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

  test('fails when the chunks hold no url', () => {
    expect(() => mergeSitemapChunks([chunk()])).toThrow(
      'no urls in the sitemap chunks'
    )
  })

  test('fails on any chunk that is not a urlset', () => {
    const notUrlset = sitemapIndex('sitemap-0.xml')
    expect(() => mergeSitemapChunks([notUrlset])).toThrow(
      'sitemap chunk 0 is not a urlset'
    )
    expect(() => mergeSitemapChunks([chunk(urlEntry('/')), notUrlset])).toThrow(
      'sitemap chunk 1 is not a urlset'
    )
  })

  test('accepts exactly 50,000 urls, the limit of one sitemap', () => {
    const xml = mergeSitemapChunks([chunk(...urlEntries(MAX_URLS_PER_SITEMAP))])
    expect(xml.match(/<url>/g)).toHaveLength(MAX_URLS_PER_SITEMAP)
  })

  test('fails past the 50,000 url limit of one sitemap', () => {
    expect(() =>
      mergeSitemapChunks([chunk(...urlEntries(MAX_URLS_PER_SITEMAP + 1))])
    ).toThrow('50001 urls exceed the 50000 sitemap limit')
  })

  describe('the 50 MB limit of one sitemap', () => {
    const paddedTo = bytes => {
      const overhead = Buffer.byteLength(chunk(urlEntry('/')))
      return chunk(urlEntry(`/${'a'.repeat(bytes - overhead)}`))
    }

    test('accepts a sitemap of exactly 50 MB', () => {
      const xml = mergeSitemapChunks([paddedTo(MAX_SITEMAP_BYTES)])
      expect(Buffer.byteLength(xml)).toBe(MAX_SITEMAP_BYTES)
    })

    test('fails one byte past 50 MB', () => {
      expect(() =>
        mergeSitemapChunks([paddedTo(MAX_SITEMAP_BYTES + 1)])
      ).toThrow('52428801 bytes exceed the 52428800 byte sitemap limit')
    })
  })
})

describe('writeSitemapUrlset', () => {
  let publicDir

  afterEach(() => rmSync(publicDir, { recursive: true, force: true }))

  const write = (file, content) =>
    writeFileSync(path.join(publicDir, file), content)

  test('merges the chunks the index lists, in its order, and nothing else', () => {
    publicDir = mkdtempSync(path.join(tmpdir(), 'sitemap-urlset-'))
    write(SITEMAP_INDEX_FILE, sitemapIndex('sitemap-1.xml', 'sitemap-0.xml'))
    write('sitemap-0.xml', chunk(urlEntry('/last')))
    write('sitemap-1.xml', chunk(urlEntry('/first')))
    write('sitemap-2.xml', chunk(urlEntry('/stale-from-an-earlier-build')))
    write(SITEMAP_FILE, chunk(urlEntry('/previous-sitemap-xml')))

    expect(listSitemapChunks(publicDir)).toEqual([
      '/sitemap-1.xml',
      '/sitemap-0.xml'
    ])
    expect(writeSitemapUrlset(publicDir)).toBe(2)
    expect(readFileSync(path.join(publicDir, SITEMAP_FILE), 'utf8')).toBe(
      chunk(urlEntry('/first'), urlEntry('/last'))
    )
  })

  test('fails when the plugin wrote no sitemap index', () => {
    publicDir = mkdtempSync(path.join(tmpdir(), 'sitemap-urlset-'))
    write('sitemap-0.xml', chunk(urlEntry('/')))

    expect(() => writeSitemapUrlset(publicDir)).toThrow(SITEMAP_INDEX_FILE)
  })
})
