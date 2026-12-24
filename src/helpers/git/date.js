import { createRequire } from 'node:module'
import { toDate } from '../to-date.js'

const require = createRequire(import.meta.url)

const createdTimestamps = require('../../../data/git-timestamps-created.json')
const modifiedTimestamps = require('../../../data/git-timestamps-modified.json')

const STATUS_PAGE_PATH = /^\/(404|500)\/?$/

const normalizePathname = pathname =>
  pathname === '/' ? pathname : pathname.replace(/\/+$/, '')

const toPathCandidates = pathname => {
  const normalizedPathname = normalizePathname(pathname)
  const relativePath =
    normalizedPathname === '/' ? '/index' : normalizedPathname

  return [
    `src/pages${relativePath}.js`,
    `src/pages${relativePath}/index.js`,
    `src/pages${relativePath}.md`,
    `src/pages${relativePath}/index.md`,
    `src/content${relativePath}.md`,
    `src/content${relativePath}.mdx`,
    `src/content${relativePath}/index.md`,
    `src/content${relativePath}/index.mdx`
  ]
}

const getDates = (pathname, timestamps) =>
  toPathCandidates(pathname)
    .map(candidate => toDate(timestamps[candidate]))
    .filter(Boolean)
    .sort((left, right) => left - right)
    .map(date => date.toISOString())

export const createPageDates =
  ({ created, modified }) =>
    pathname => {
      const publishedDate = getDates(pathname, created).at(0)
      const modifiedDate = getDates(pathname, modified).at(-1)
      return publishedDate || modifiedDate
        ? { publishedDate, modifiedDate }
        : undefined
    }

export const getPageDates = createPageDates({
  created: createdTimestamps,
  modified: modifiedTimestamps
})

export const addPageDates = ({ page, actions, datesOf = getPageDates }) => {
  const dates = datesOf(page.path)
  if (!dates) return

  actions.deletePage(page)
  actions.createPage({ ...page, context: { ...page.context, dates } })

  const status = STATUS_PAGE_PATH.exec(page.path)?.[1]
  if (status) actions.createPage({ ...page, path: `/${status}.html` })
}
