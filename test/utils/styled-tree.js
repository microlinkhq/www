import { descendants, parseHtml } from './fake-dom'
import { renderStyles } from './render-styles'

const classesOf = node => (node.attributes.class ?? '').split(' ')

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const rulesFor = (css, node, suffix = '') =>
  classesOf(node)
    .flatMap(name => [
      ...css.matchAll(
        new RegExp(`(?:\\.${name})+${escapeRegExp(suffix)}\\{([^}]*)\\}`, 'g')
      )
    ])
    .map(([, declarations]) => declarations)

export const styledTree = (element, options) => {
  const { html, css: tags } = renderStyles(element, options)
  const css = tags.replace(/<\/?style[^>]*>/g, '')
  const base = css.replace(
    /@(media|keyframes)[^{]*\{(?:[^{}]*\{[^{}]*\})*\}/g,
    ''
  )
  const nodes = descendants(parseHtml(html))
  return {
    html,
    css,
    all: predicate => nodes.filter(predicate),
    find: predicate => nodes.find(predicate),
    byLabel: label =>
      nodes.find(node => node.attributes['aria-label'] === label),
    indexOf: node => nodes.indexOf(node),
    styleOf: (node, suffix) => rulesFor(base, node, suffix).join(''),
    mediaStyleOf: (node, query) =>
      [...css.matchAll(/@media ([^{]*)\{((?:[^{}]*\{[^{}]*\})*)\}/g)]
        .filter(([, condition]) => condition.includes(query))
        .flatMap(([, , rules]) => rulesFor(rules, node))
        .join('')
  }
}

export const ancestorsOf = node =>
  node.parentNode ? [node.parentNode, ...ancestorsOf(node.parentNode)] : []
