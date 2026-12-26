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

const isIndexRoute = route => path.posix.basename(route) === 'index'

const candidatesOf = (route, extensions) =>
  extensions.flatMap(extension => [
    ...(isIndexRoute(route) ? [] : [`${route}${extension}`]),
    `${route}/index${extension}`
  ])

const pageFilesOf = route =>
  candidatesOf(route, PAGE_EXTENSIONS)
    .filter(isPageFile)
    .map(file => `src/pages${file}`)

const contentFilesOf = route =>
  route.startsWith(CONTENT_WITHOUT_PAGES)
    ? []
    : candidatesOf(route, CONTENT_EXTENSIONS).map(file => `src/content${file}`)

const skillNameOf = route => {
  if (!route.startsWith(SKILLS_ROUTE)) return null
  const name = route.slice(SKILLS_ROUTE.length)
  return name.includes('/') ? null : name
}

const skillFilesOf = route => {
  const name = skillNameOf(route)
  if (name === null) return []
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

const isFetchedPage = href => {
  const route = routeOf(href)
  return !hasDotSegment(route) && skillNameOf(route) !== null
}

const missingCheckedInPages = links =>
  links.filter(({ href }) => !isFetchedPage(href) && !pageExists(href))

module.exports = {
  CONTENT_EXTENSIONS,
  SITE_ORIGIN,
  SKILLS_CONTENT_DIR,
  isFetchedPage,
  missingCheckedInPages,
  pageExists,
  routeOf
}
