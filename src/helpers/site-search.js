import MiniSearch from 'minisearch'

import { toMarkdownUrl } from './page-markdown.js'

const MAX_RESULTS = 10
const MAX_EXCERPT_LENGTH = 500
const MIN_PREFIX_LENGTH = 4
const MIN_FUZZY_LENGTH = 6
const FUZZY_DISTANCE = 0.2

const STOP_WORDS = new Set(
  'a an and are as at be by can do does for from how i in is it my of on or that the this to what when which with without you your'.split(
    ' '
  )
)

const CODE_FENCE = /^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm
const IMAGE = /!\[[^\]]*\]\([^)]*\)/g
const LINK = /\[([^\]]*)\]\([^)]*\)/g
const HEADING = /^#{1,6} +(.+)$/
const SUBHEADING = /^#{2,6} /
const HEADING_START = /^(?=#{1,6} )/m

const toTerm = term => {
  const normalized = term.toLowerCase()
  return STOP_WORDS.has(normalized) ? null : normalized
}

const INDEX_OPTIONS = {
  idField: 'pathname',
  fields: ['title', 'pathname', 'description', 'headings', 'text'],
  storeFields: ['title', 'description', 'sections'],
  processTerm: toTerm
}

const SEARCH_OPTIONS = {
  boost: { title: 4, pathname: 3, description: 2, headings: 2 },
  prefix: term => term.length >= MIN_PREFIX_LENGTH,
  fuzzy: term => (term.length >= MIN_FUZZY_LENGTH ? FUZZY_DISTANCE : false)
}

const toPlainText = markdown =>
  markdown.replace(CODE_FENCE, '').replace(IMAGE, '').replace(LINK, '$1')

const toSection = block => {
  const [firstLine, ...rest] = block.split('\n')
  const heading = firstLine.match(HEADING)?.[1]
  return heading
    ? { heading, text: rest.join('\n').trim() }
    : { heading: '', text: block.trim() }
}

const isHeadingOnly = block => SUBHEADING.test(block) && !toSection(block).text

const toDocument = ({ pathname, title, description = '', markdown }) => {
  const blocks = toPlainText(markdown).split(HEADING_START)
  const sections = [
    ...blocks.map(toSection).filter(({ text }) => text),
    ...blocks.filter(isHeadingOnly).map(toSection)
  ]
  return {
    pathname,
    title,
    description,
    sections,
    headings: sections.map(({ heading }) => heading).join('\n'),
    text: sections.map(({ text }) => text).join('\n')
  }
}

export const serializeSearchIndex = pages => {
  const index = new MiniSearch(INDEX_OPTIONS)
  index.addAll(pages.map(toDocument))
  return JSON.stringify(index)
}

export const loadSearchIndex = serialized =>
  MiniSearch.loadJSON(serialized, INDEX_OPTIONS)

const countTerms = (text, terms) => {
  const lowerCased = text.toLowerCase()
  return terms.filter(term => lowerCased.includes(term)).length
}

const bestMatch = (items, terms, toText) =>
  items.reduce(
    (best, item) => {
      const count = countTerms(toText(item), terms)
      return count > best.count ? { item, count } : best
    },
    { item: items[0], count: 0 }
  ).item

const truncate = text =>
  text.length > MAX_EXCERPT_LENGTH
    ? `${text.slice(0, MAX_EXCERPT_LENGTH).replace(/\s+\S*$/, '')}…`
    : text

const toExcerpt = (sections, terms) => {
  if (sections.length === 0) return ''
  const { heading, text } = bestMatch(
    sections,
    terms,
    section => `${section.heading}\n${section.text}`
  )
  const paragraphs = text.split(/\n{2,}/)
  const start = paragraphs.indexOf(
    bestMatch(paragraphs, terms, paragraph => paragraph)
  )
  const excerpt = truncate(paragraphs.slice(start).join('\n\n'))
  return [heading && `**${heading}**`, excerpt].filter(Boolean).join('\n\n')
}

const toResult = ({ id, title, description, sections, terms }) =>
  [
    `## [${title}](${toMarkdownUrl(id)})`,
    description,
    toExcerpt(sections, terms)
  ]
    .filter(Boolean)
    .join('\n\n')

const NO_RESULTS =
  'No page matches this query. Try fewer or different keywords, or browse every page at https://microlink.io/llms.txt.'

export const searchMarkdown = (index, query) => {
  const results = index.search(query, SEARCH_OPTIONS).slice(0, MAX_RESULTS)
  const body = results.length > 0 ? results.map(toResult) : [NO_RESULTS]
  return `${['# Search results', ...body].join('\n\n')}\n`
}
