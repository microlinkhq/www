const BLOCK_TAGS = new Set(['div', 'p', 'ul', 'ol', 'li', 'th', 'td'])

const isBlock = node =>
  BLOCK_TAGS.has(node.type) || BLOCK_TAGS.has(node.props?.as)

const hasNoText = node => node.props.children === undefined

const walk = node => {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(walk).join('')
  if (node.props !== undefined) {
    if (hasNoText(node)) return ' '
    const inner = walk(node.props.children)
    return isBlock(node) ? ` ${inner} ` : inner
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
