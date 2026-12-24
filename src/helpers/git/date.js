import createdTimestamps from '../../../data/git-timestamps-created.json'
import modifiedTimestamps from '../../../data/git-timestamps-modified.json'
import { toDate } from '../to-date'

const normalizePathname = pathname => {
  if (!pathname) return '/'
  if (pathname === '/') return pathname
  return pathname.replace(/\/+$/, '')
}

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

const getDatesFromPathname = (pathname, timestamps) =>
  toPathCandidates(pathname)
    .map(candidate => toDate(timestamps[candidate]))
    .filter(Boolean)
    .sort((left, right) => left - right)

export const getLastModifiedFromPathname = pathname =>
  getDatesFromPathname(pathname, modifiedTimestamps).at(-1)

export const getCreatedFromPathname = pathname =>
  getDatesFromPathname(pathname, createdTimestamps).at(0)
