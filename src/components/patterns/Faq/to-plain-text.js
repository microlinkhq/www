const BLOCK_TAGS = new Set(['div', 'p', 'ul', 'ol', 'li', 'th', 'td'])

const EMPTY_INLINE_TAGS = new Set([
  'a',
  'b',
  'code',
  'em',
  'i',
  'span',
  'strong',
  'wbr'
])

const hasTag = (tags, node) => tags.has(node.type) || tags.has(node.props.as)

const breaksText = node =>
  node.props.children === undefined && !hasTag(EMPTY_INLINE_TAGS, node)

const walk = node => {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(walk).join('')
  if (node.props !== undefined) {
    if (breaksText(node)) return ' '
    const inner = walk(node.props.children)
    return hasTag(BLOCK_TAGS, node) ? ` ${inner} ` : inner
  }
  return ''
}

const toPlainText = node =>
  walk(node)
    .replace(/\u2011/g, '-')
    .replace(/\u2060/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export default toPlainText
