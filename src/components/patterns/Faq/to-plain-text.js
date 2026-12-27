const BLOCK_TAGS = new Set(['div', 'p', 'ul', 'ol', 'li', 'th', 'td'])

const isBlock = node =>
  BLOCK_TAGS.has(node.type) || BLOCK_TAGS.has(node.props?.as)

const SEPARATING_EMPTY_TAGS = new Set([
  'br',
  'hr',
  'iframe',
  'img',
  'input',
  'video'
])

const isComponent = tag => typeof tag === 'function' || typeof tag === 'object'

const breaksText = node => {
  const tag = node.props.as ?? node.type
  return (
    node.props.children === undefined &&
    (isComponent(tag) || SEPARATING_EMPTY_TAGS.has(tag))
  )
}

const walk = node => {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(walk).join('')
  if (node.props !== undefined) {
    if (breaksText(node)) return ' '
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
