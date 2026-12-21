'use strict'

const fs = require('fs')
const path = require('path')

const ROOT = path.resolve(__dirname, '../..')
const SITE_ORIGIN = 'https://microlink.io'
const PAGE_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx']
const CONTENT_EXTENSIONS = ['.mdx', '.md']
const IGNORED_PAGE_FILE = /^(_|\.|template-)|\.d\.tsx?$|\.(spec|test)\.[jt]sx?$/
const IGNORED_PAGE_DIR = '__tests__'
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

const isPageFile = file =>
  !file.split('/').includes(IGNORED_PAGE_DIR) &&
  !IGNORED_PAGE_FILE.test(path.posix.basename(file))

const pageFilesOf = route =>
  PAGE_EXTENSIONS.flatMap(extension => [
    `${route}${extension}`,
    `${route}/index${extension}`
  ])
    .filter(isPageFile)
    .map(file => `src/pages${file}`)

const contentFilesOf = route =>
  route.startsWith(CONTENT_WITHOUT_PAGES)
    ? []
    : CONTENT_EXTENSIONS.flatMap(extension => [
      `src/content${route}${extension}`,
      `src/content${route}/index${extension}`
    ])

const skillFilesOf = route => {
  if (!route.startsWith(SKILLS_ROUTE)) return []
  const name = route.slice(SKILLS_ROUTE.length)
  if (name.includes('/')) return []
  return CONTENT_EXTENSIONS.map(
    extension => `${SKILLS_CONTENT_DIR}/${name}${extension}`
  )
}

const sourceFilesOf = route => [
  ...pageFilesOf(route),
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
    sourceFilesOf(route).some(file => fs.existsSync(path.join(root, file)))
  )
}

module.exports = {
  CONTENT_EXTENSIONS,
  SITE_ORIGIN,
  SKILLS_CONTENT_DIR,
  pageExists
}
