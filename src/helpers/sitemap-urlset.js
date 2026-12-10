import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

export const SITEMAP_FILE = 'sitemap.xml'
const MAX_URLS_PER_SITEMAP = 50000
const SITEMAP_CHUNK_FILE = /^sitemap-(\d+)\.xml$/
const URL_ENTRY = /<url>[\s\S]*?<\/url>/g
const URLSET_OPEN_TAG = /<urlset[^>]*>/

const chunkIndex = file => Number(file.match(SITEMAP_CHUNK_FILE)[1])

export const listSitemapChunks = publicDir =>
  readdirSync(publicDir)
    .filter(file => SITEMAP_CHUNK_FILE.test(file))
    .sort((a, b) => chunkIndex(a) - chunkIndex(b))

export const mergeSitemapChunks = chunks => {
  if (chunks.length === 0) throw new Error('no sitemap chunks to merge')
  const urlsetOpenTag = chunks[0].match(URLSET_OPEN_TAG)[0]
  const urls = chunks.flatMap(chunk => chunk.match(URL_ENTRY) || [])
  if (urls.length > MAX_URLS_PER_SITEMAP) {
    throw new Error(
      `${urls.length} urls exceed the ${MAX_URLS_PER_SITEMAP} sitemap limit`
    )
  }
  return `<?xml version="1.0" encoding="UTF-8"?>${urlsetOpenTag}${urls.join(
    ''
  )}</urlset>`
}

export const writeSitemapUrlset = publicDir => {
  const chunks = listSitemapChunks(publicDir).map(file =>
    readFileSync(path.join(publicDir, file), 'utf8')
  )
  const xml = mergeSitemapChunks(chunks)
  writeFileSync(path.join(publicDir, SITEMAP_FILE), xml)
  return xml.match(URL_ENTRY).length
}
