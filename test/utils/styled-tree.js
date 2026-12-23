import { descendants, parseHtml } from './fake-dom'
import { renderStyles } from './render-styles'

const COMMENTS_AND_TAGS = /\/\*[\s\S]*?\*\/|<\/?style[^>]*>/g

const closingBrace = (css, open) => {
  let depth = 1
  let at = open + 1
  while (depth > 0) {
    if (css[at] === '{') depth++
    if (css[at] === '}') depth--
    at++
  }
  return at - 1
}

const parseRules = (css, media = '') => {
  const rules = []
  let from = 0
  let open = css.indexOf('{')
  while (open !== -1) {
    const close = closingBrace(css, open)
    const prelude = css.slice(from, open).trim()
    const body = css.slice(open + 1, close)
    if (prelude.startsWith('@media')) {
      rules.push(...parseRules(body, `${media} ${prelude}`))
    } else if (!prelude.startsWith('@')) {
      rules.push({ media, selectors: prelude.split(','), declarations: body })
    }
    from = close + 1
    open = css.indexOf('{', from)
  }
  return rules
}

const ownSelector = (name, suffix) => {
  const own = `.${name}`
  return selector => {
    let rest = selector.trim()
    if (!rest.startsWith(own)) return false
    while (rest.startsWith(own)) rest = rest.slice(own.length)
    return rest === suffix
  }
}

const declarationsFor = (rules, node, suffix = '') =>
  (node.attributes.class ?? '')
    .split(' ')
    .filter(Boolean)
    .flatMap(name => {
      const isOwn = ownSelector(name, suffix)
      return rules.filter(({ selectors }) => selectors.some(isOwn))
    })
    .map(({ declarations }) => declarations)
    .join('')

export const styledTree = (element, options) => {
  const { html, css: tags } = renderStyles(element, options)
  const css = tags.replace(COMMENTS_AND_TAGS, '')
  const rules = parseRules(css)
  const base = rules.filter(({ media }) => !media)
  const nodes = descendants(parseHtml(html))
  return {
    html,
    css,
    all: predicate => nodes.filter(predicate),
    find: predicate => nodes.find(predicate),
    byLabel: label =>
      nodes.find(node => node.attributes['aria-label'] === label),
    indexOf: node => nodes.indexOf(node),
    styleOf: (node, suffix) => declarationsFor(base, node, suffix),
    mediaStyleOf: (node, query, suffix) =>
      declarationsFor(
        rules.filter(({ media }) => media.includes(query)),
        node,
        suffix
      )
  }
}

export const ancestorsOf = node =>
  node.parentNode ? [node.parentNode, ...ancestorsOf(node.parentNode)] : []
