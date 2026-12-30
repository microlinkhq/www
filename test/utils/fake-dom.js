import { ServerLocation } from '@gatsbyjs/reach-router'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'styled-components'
import { vi } from 'vitest'
import theme from '../../src/theme'

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml'

const HTML_TOKEN = /<(\/?)([\w-]+)([^>]*?)(\/?)>|[^<]+/g
const HTML_ATTRIBUTE = /([\w-]+)(?:="([^"]*)")?/g
const HTML_ENTITIES = {
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#x27;': "'",
  '&amp;': '&'
}

const decodeEntities = text =>
  text.replace(/&(lt|gt|quot|#x27|amp);/g, entity => HTML_ENTITIES[entity])

const appendHtml = (root, html) => {
  let parent = root
  for (const [token, closes, name, attributes, isVoid] of html.matchAll(
    HTML_TOKEN
  )) {
    if (closes) parent = parent.parentNode
    else if (name) {
      const node = new FakeNode(name, root.ownerDocument)
      for (const [, key, value = ''] of attributes.matchAll(HTML_ATTRIBUTE)) {
        node.setAttribute(key, decodeEntities(value))
      }
      parent.appendChild(node)
      if (!isVoid) parent = node
    } else {
      parent.appendChild(
        new FakeNode('#text', root.ownerDocument, decodeEntities(token))
      )
    }
  }
}

const reactProps = node => {
  const key = Object.keys(node).find(name => name.startsWith('__reactProps$'))
  return key ? node[key] : {}
}

const eventOn = (node, event) => ({
  target: node,
  currentTarget: node,
  nativeEvent: {},
  ...event
})

class FakeNode {
  constructor (name, ownerDocument, text = '') {
    this.nodeType = name === '#text' ? 3 : 1
    this.nodeName = this.tagName = name.toUpperCase()
    this.namespaceURI = HTML_NAMESPACE
    this.ownerDocument = ownerDocument
    this.nodeValue = text
    this.childNodes = []
    this.parentNode = null
    this.attributes = {}
    this.style = { setProperty () {} }
    this.listeners = []
  }

  pause () {
    this.paused = true
  }

  decode () {
    return new Promise(() => {})
  }

  get firstChild () {
    return this.childNodes[0] ?? null
  }

  get lastChild () {
    return this.childNodes.at(-1) ?? null
  }

  get options () {
    return descendants(this).filter(node => node.nodeName === 'OPTION')
  }

  get textContent () {
    return this.nodeType === 3
      ? this.nodeValue
      : this.childNodes.map(child => child.textContent).join('')
  }

  set textContent (text) {
    this.childNodes = text
      ? [new FakeNode('#text', this.ownerDocument, text)]
      : []
  }

  get innerHTML () {
    return this.html ?? ''
  }

  set innerHTML (html) {
    this.html = html
    this.childNodes = []
    appendHtml(this, html)
  }

  get parentElement () {
    return this.parentNode
  }

  contains (node) {
    return descendants(this).includes(node)
  }

  get previousElementSibling () {
    const elements = (this.parentNode?.childNodes ?? []).filter(
      node => node.nodeType === 1
    )
    return elements[elements.indexOf(this) - 1] ?? null
  }

  appendChild (child) {
    return this.insertBefore(child, null)
  }

  insertBefore (child, before) {
    child.parentNode?.removeChild(child)
    const index = before ? this.childNodes.indexOf(before) : Infinity
    this.childNodes.splice(index, 0, child)
    child.parentNode = this
    return child
  }

  removeChild (child) {
    const focused = this.ownerDocument.activeElement
    if (focused && child.contains(focused)) {
      this.ownerDocument.activeElement = this.ownerDocument.body
    }
    this.childNodes = this.childNodes.filter(node => node !== child)
    child.parentNode = null
    return child
  }

  matches (selector) {
    return selector.split(',').some(part => {
      const simple = part.trim()
      if (simple.startsWith('.')) {
        return (this.attributes.class ?? '')
          .split(' ')
          .includes(simple.slice(1))
      }
      const present = simple.match(/^\[([\w-]+)\]$/)
      if (present) return present[1] in this.attributes
      const attribute = simple.match(/^\[([\w-]+)="([^"]*)"\]$/)
      if (attribute) return this.attributes[attribute[1]] === attribute[2]
      return this.nodeName === simple.toUpperCase()
    })
  }

  closest (selector) {
    if (this.nodeType === 1 && this.matches(selector)) return this
    return this.parentNode?.closest?.(selector) ?? null
  }

  setAttribute (name, value) {
    this.attributes[name] = String(value)
  }

  removeAttribute (name) {
    delete this.attributes[name]
  }

  addEventListener (type, fn) {
    this.listeners.push([type, fn])
  }

  removeEventListener (type, fn) {
    this.listeners = this.listeners.filter(
      ([name, handler]) => name !== type || handler !== fn
    )
  }

  querySelector (selector) {
    const matchers = selector.split(',').map(selectorMatcher)
    return (
      descendants(this)
        .slice(1)
        .find(node => matchers.some(matches => matches(node))) ?? null
    )
  }

  scrollTo () {}

  setSelectionRange () {}

  focus () {
    if (this.ownerDocument.activeElement === this) return
    this.ownerDocument.activeElement?.blur()
    this.ownerDocument.activeElement = this
    this.focusRuns = (this.focusRuns ?? 0) + 1
    reactProps(this).onFocus?.(eventOn(this))
  }

  blur () {
    if (this.ownerDocument.activeElement !== this) return
    this.ownerDocument.activeElement = null
    this.blurRuns = (this.blurRuns ?? 0) + 1
    reactProps(this).onBlur?.(eventOn(this))
  }
}

const createDocument = () => {
  const document = {
    nodeType: 9,
    activeElement: null,
    hidden: false,
    listeners: [],
    addEventListener (type, fn) {
      this.listeners.push([type, fn])
    },
    removeEventListener (type, fn) {
      this.listeners = this.listeners.filter(
        ([name, handler]) => name !== type || handler !== fn
      )
    },
    createElement: name => new FakeNode(name, document),
    createElementNS: (_, name) => new FakeNode(name, document),
    createTextNode: text => new FakeNode('#text', document, text)
  }
  document.createTreeWalker = root => {
    const texts = descendants(root).filter(node => node.nodeType === 3)
    return { nextNode: () => texts.shift() ?? null }
  }
  document.documentElement = new FakeNode('html', document)
  document.body = new FakeNode('body', document)
  return document
}

export const DECODES_IMAGES = {
  enhance: node => {
    node.decode = async () => {}
  }
}

export const parseHtml = html => {
  const root = createDocument().createElement('body')
  appendHtml(root, html)
  return root
}

const ATTRIBUTE_SELECTOR = /^\s*\[([\w-]+)="([^"]*)"\]\s*$/

const TAG_SELECTOR = /^\s*([a-z][a-z0-9]*)\s*$/

const selectorMatcher = selector => {
  const tag = selector.match(TAG_SELECTOR)?.[1].toUpperCase()
  if (tag) return node => node.nodeName === tag
  const match = selector.match(ATTRIBUTE_SELECTOR)
  if (!match) throw new Error(`fake DOM cannot match the selector ${selector}`)
  const [, name, value] = match
  return node => node.attributes?.[name] === value
}

export const descendants = node => [
  node,
  ...node.childNodes.flatMap(child => descendants(child))
]

const renderTree = (root, element) =>
  root.render(
    createElement(
      ServerLocation,
      { url: '/' },
      createElement(ThemeProvider, { theme }, element)
    )
  )

export const mountInFakeDom = async (
  element,
  { window = {}, enhance = () => {} } = {}
) => {
  const document = createDocument()
  const create = document.createElement
  document.createElement = name => {
    const node = create(name)
    enhance(node)
    return node
  }
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('document', document)
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('removeEventListener', () => {})
  vi.stubGlobal('window', {
    document,
    HTMLIFrameElement: class {},
    AbortController,
    addEventListener () {},
    removeEventListener () {},
    ...window
  })

  const container = document.createElement('div')
  const root = createRoot(container)
  const run = callback => act(async () => callback())
  const rerender = next => run(() => renderTree(root, next))
  await rerender(element)

  const all = predicate => descendants(container).filter(predicate)
  const byLabel = label =>
    all(node => node.attributes['aria-label'] === label)[0]
  const pressMouse = (node, handledBy) =>
    run(() => {
      let keepsFocus = false
      reactProps(handledBy).onMouseDown?.({
        ...eventOn(handledBy),
        target: node,
        preventDefault: () => {
          keepsFocus = true
        }
      })
      if (!keepsFocus) document.activeElement?.blur()
    })

  return {
    document,
    all,
    byLabel,
    props: reactProps,
    text: () => container.textContent,
    wait: ms => run(() => vi.advanceTimersByTimeAsync(ms)),
    focus: node => run(() => node.focus()),
    blur: node => run(() => node.blur()),
    type: (node, value) =>
      run(() => {
        node.value = value
        reactProps(node).onChange({ target: node })
      }),
    press: (node, key, event) =>
      run(() =>
        reactProps(node).onKeyDown({
          ...eventOn(node),
          key,
          preventDefault () {},
          ...event
        })
      ),
    paste: (node, text) =>
      run(() =>
        reactProps(node).onPaste({
          clipboardData: { getData: () => text },
          currentTarget: node,
          preventDefault () {}
        })
      ),
    run,
    rerender,
    fireError: node => run(() => reactProps(node).onError({ target: node })),
    input: node => run(() => reactProps(node).onInput(eventOn(node))),
    click: async (node, whileHeld, { bubblesTo = node, ...event } = {}) => {
      if (reactProps(node).disabled) return
      node.clickRuns = (node.clickRuns ?? 0) + 1
      await pressMouse(node, bubblesTo)
      await whileHeld?.()
      await run(() =>
        reactProps(bubblesTo).onClick({
          ...eventOn(bubblesTo),
          target: node,
          ...event
        })
      )
    },
    fireOnDocument: (type, event) =>
      run(() =>
        document.listeners
          .filter(([name]) => name === type)
          .forEach(([, listener]) => listener({ type, ...event }))
      ),
    unmount: () => run(() => root.unmount())
  }
}
