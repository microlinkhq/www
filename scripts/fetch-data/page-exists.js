'use strict'

const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '../..')
const SITE_ORIGIN = 'https://microlink.io'
const CONTENT_WITHOUT_PAGES = '/fragments/'
const SKILLS_ROUTE = '/skills/'
const SKILLS_CONTENT_DIR = 'data/skills-content'

const decodedPath = pathname => {
  try {
    return decodeURIComponent(pathname)
  } catch (_) {
    return pathname
  }
}

const routeOf = href =>
  decodedPath(new URL(href, SITE_ORIGIN).pathname).replace(/\/+$/, '')

const contentFilesOf = route =>
  route.startsWith(CONTENT_WITHOUT_PAGES)
    ? []
    : [`src/content${route}.md`, `src/content${route}/index.md`]

const skillNameOf = route =>
  route.startsWith(SKILLS_ROUTE) ? route.slice(SKILLS_ROUTE.length) : ''

const skillFilesOf = route => {
  const name = skillNameOf(route)
  return name && !name.includes('/') ? [`${SKILLS_CONTENT_DIR}/${name}.md`] : []
}

const pageFilesOf = route => [
  `src/pages${route}.js`,
  `src/pages${route}/index.js`,
  ...contentFilesOf(route),
  ...skillFilesOf(route)
]

const DOT_SEGMENTS = ['.', '..']

const hasDotSegment = route =>
  route.split('/').some(segment => DOT_SEGMENTS.includes(segment))

const pageExists = (href, root = ROOT) => {
  const route = routeOf(href)
  return (
    !hasDotSegment(route) &&
    pageFilesOf(route).some(file => fs.existsSync(path.join(root, file)))
  )
}

module.exports = { SITE_ORIGIN, SKILLS_CONTENT_DIR, pageExists }
