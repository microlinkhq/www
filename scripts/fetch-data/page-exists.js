'use strict'

const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '../..')
const SITE_ORIGIN = 'https://microlink.io'
const CONTENT_WITHOUT_PAGES = '/fragments/'

const decodedPath = pathname => {
  try {
    return decodeURIComponent(pathname)
  } catch (_) {
    return pathname
  }
}

const routeOf = href =>
  decodedPath(new URL(href, SITE_ORIGIN).pathname).replace(/\/+$/, '')

const pageFilesOf = route => [
  `src/pages${route}.js`,
  `src/pages${route}/index.js`,
  ...(route.startsWith(CONTENT_WITHOUT_PAGES)
    ? []
    : [`src/content${route}.md`, `src/content${route}/index.md`])
]

const pageExists = href =>
  pageFilesOf(routeOf(href)).some(file => fs.existsSync(path.join(ROOT, file)))

module.exports = { SITE_ORIGIN, pageExists }
