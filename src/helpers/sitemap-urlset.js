import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

export const SITEMAP_FILE = 'sitemap.xml'
export const SITEMAP_INDEX_FILE = 'sitemap-index.xml'
export const MAX_URLS_PER_SITEMAP = 50000
export const MAX_SITEMAP_BYTES = 50 * 1024 * 1024
const SITEMAP_LOC = /<loc>([^<]+)<\/loc>/g
const URL_ENTRY = /<url>[\s\S]*?<\/url>/g
const URLSET_OPEN_TAG = /<urlset[^>]*>/

export const listSitemapChunks = publicDir =>
  Array.from(
    readFileSync(path.join(publicDir, SITEMAP_INDEX_FILE), 'utf8').matchAll(
      SITEMAP_LOC
    ),
    ([, loc]) => new URL(loc).pathname
  )

const urlsetOpenTagOf = (chunk, index) => {
  const [openTag] = chunk.match(URLSET_OPEN_TAG) || []
  if (!openTag) throw new Error(`sitemap chunk ${index} is not a urlset`)
  return openTag
}

export const mergeSitemapChunks = chunks => {
  if (chunks.length === 0) throw new Error('no sitemap chunks to merge')
  const [urlsetOpenTag] = chunks.map(urlsetOpenTagOf)
  const urls = chunks.flatMap(chunk => chunk.match(URL_ENTRY) || [])
  if (urls.length === 0) throw new Error('no urls in the sitemap chunks')
  if (urls.length > MAX_URLS_PER_SITEMAP) {
    throw new Error(
      `${urls.length} urls exceed the ${MAX_URLS_PER_SITEMAP} sitemap limit`
    )
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>${urlsetOpenTag}${urls.join(
    ''
  )}</urlset>`
  const bytes = Buffer.byteLength(xml)
  if (bytes > MAX_SITEMAP_BYTES) {
    throw new Error(
      `${bytes} bytes exceed the ${MAX_SITEMAP_BYTES} byte sitemap limit`
    )
  }
  return xml
}

export const writeSitemapUrlset = publicDir => {
  const chunks = listSitemapChunks(publicDir).map(pathname =>
    readFileSync(path.join(publicDir, pathname), 'utf8')
  )
  const xml = mergeSitemapChunks(chunks)
  writeFileSync(path.join(publicDir, SITEMAP_FILE), xml)
  return xml.match(URL_ENTRY).length
}
