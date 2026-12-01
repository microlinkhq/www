import { fromHtml } from 'hast-util-from-html'
import { select, selectAll } from 'hast-util-select'
import { toMdast } from 'hast-util-to-mdast'
import { gfmStrikethroughToMarkdown } from 'mdast-util-gfm-strikethrough'
import { gfmTableToMarkdown } from 'mdast-util-gfm-table'
import { toMarkdown } from 'mdast-util-to-markdown'
import { toString } from 'mdast-util-to-string'
import { SKIP, visit } from 'unist-util-visit'

const NON_CONTENT_TAGS = new Set([
  'button',
  'canvas',
  'dialog',
  'input',
  'noscript',
  'script',
  'select',
  'style',
  'svg',
  'template',
  'textarea'
])

const URL_PROPERTIES = ['href', 'src']

const HEADING = /^h[1-6]$/

const TABLE_CELL = /^t[dh]$/

const CELL_BLOCKS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'center',
  'dd',
  'details',
  'dir',
  'div',
  'dl',
  'dt',
  'fieldset',
  'figcaption',
  'figure',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'legend',
  'li',
  'main',
  'marquee',
  'multicol',
  'nav',
  'object',
  'ol',
  'p',
  'picture',
  'pre',
  'section',
  'summary',
  'table',
  'tbody',
  'td',
  'tfoot',
  'th',
  'thead',
  'tr',
  'ul'
])

const MARKDOWN_OPTIONS = {
  bullet: '-',
  extensions: [gfmTableToMarkdown(), gfmStrikethroughToMarkdown()]
}

const isInlineImage = ({ tagName, properties }) =>
  tagName === 'img' && /^data:/.test(properties.src)

const isHidden = ({ properties }) => properties.ariaHidden === 'true'

const isElement = node => node.type === 'element'

const isVisible = node =>
  node.type !== 'comment' && !(isElement(node) && isHidden(node))

const isContent = node =>
  !isElement(node) ||
  !(NON_CONTENT_TAGS.has(node.tagName) || isInlineImage(node))

const text = value => ({ type: 'text', value })

const space = () => text(' ')

const hasText = node => Boolean(toString(node).trim())

const isLabelledImage = node =>
  node.tagName !== 'img' &&
  Boolean(node.properties.role?.includes('img')) &&
  !select('pre', node)

const imageLabel = node =>
  node.properties.ariaLabel ||
  selectAll('title, desc', node).map(toString).join('. ')

const hasName = link =>
  hasText(link) ||
  selectAll('img', link).some(({ properties }) => properties.alt)

const replaceImageWithLabel = node => {
  if (!isElement(node) || !isLabelledImage(node)) return node
  const label = imageLabel(node)
  return label ? text(label) : node
}

const nameLink = node => {
  if (node.tagName !== 'a' || !node.properties.ariaLabel || hasName(node)) {
    return
  }
  node.children = [text(node.properties.ariaLabel)]
}

const isLink = node => node?.type === 'link'

const separateLinks = tree => {
  visit(tree, node => {
    if (!node.children) return
    node.children = node.children.flatMap((child, index) =>
      isLink(child) && isLink(node.children[index + 1])
        ? [child, space()]
        : [child]
    )
  })
  return tree
}

const joinLines = heading =>
  visit(heading, { tagName: 'br' }, (_, index, parent) => {
    parent.children[index] = space()
    return SKIP
  })

const separateBlocks = cell =>
  visit(cell, 'element', (node, index, parent) => {
    if (!parent || !CELL_BLOCKS.has(node.tagName)) return
    node.tagName = 'span'
    parent.children.splice(index, 0, space())
    return index + 2
  })

const resolveUrls = ({ properties }, pageUrl) => {
  for (const name of URL_PROPERTIES) {
    if (name in properties && URL.canParse(properties[name], pageUrl)) {
      properties[name] = new URL(properties[name], pageUrl).href
    }
  }
}

const clean = (node, pageUrl) => {
  node.children = node.children
    .filter(isVisible)
    .map(replaceImageWithLabel)
    .filter(isContent)
  node.children.filter(isElement).forEach(child => clean(child, pageUrl))
  nameLink(node)
  if (HEADING.test(node.tagName)) joinLines(node)
  if (TABLE_CELL.test(node.tagName)) separateBlocks(node)
  resolveUrls(node, pageUrl)
}

const selectFirst = (selectors, tree) => {
  for (const selector of selectors) {
    const node = select(selector, tree)
    if (node) return node
  }
}

export const htmlToMarkdown = ({ html, selectors, url }) => {
  const content = selectFirst(selectors, fromHtml(html))
  if (!content) return ''
  clean(content, url)
  return toMarkdown(separateLinks(toMdast(content)), MARKDOWN_OPTIONS)
}
