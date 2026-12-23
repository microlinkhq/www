import { ServerLocation } from '@gatsbyjs/reach-router'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'styled-components'
import { vi } from 'vitest'
import theme from '../../src/theme'

const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml'

const reactProps = node => {
  const key = Object.keys(node).find(name => name.startsWith('__reactProps$'))
  return key ? node[key] : {}
}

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
    const matchers = selector.split(',').map(attributeMatcher)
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
    reactProps(this).onFocus?.({ target: this })
  }

  blur () {
    if (this.ownerDocument.activeElement !== this) return
    this.ownerDocument.activeElement = null
    this.blurRuns = (this.blurRuns ?? 0) + 1
    reactProps(this).onBlur?.({ target: this })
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
  document.documentElement = new FakeNode('html', document)
  return document
}

const ATTRIBUTE_SELECTOR = /^\s*\[([\w-]+)="([^"]*)"\]\s*$/

const attributeMatcher = selector => {
  const match = selector.match(ATTRIBUTE_SELECTOR)
  if (!match) throw new Error(`fake DOM cannot match the selector ${selector}`)
  const [, name, value] = match
  return node => node.attributes?.[name] === value
}

const descendants = node => [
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
  const pressMouse = node =>
    run(() => {
      let keepsFocus = false
      reactProps(node).onMouseDown?.({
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
          key,
          target: node,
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
    click: async (node, whileHeld) => {
      if (reactProps(node).disabled) return
      node.clickRuns = (node.clickRuns ?? 0) + 1
      await pressMouse(node)
      await whileHeld?.()
      await run(() => reactProps(node).onClick({ target: node }))
    },
    unmount: () => run(() => root.unmount())
  }
}
