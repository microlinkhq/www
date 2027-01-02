import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import Hero from '../../../../../../src/components/pages/home/hero/index'
import {
  CYCLE,
  DEFAULT_URLS,
  derive
} from '../../../../../../src/components/pages/home/hero/constants'
import microlink from '../../../../../../src/helpers/microlink'
import { browserTab } from '../../../../../utils/browser-tabs'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }))

vi.mock('helpers/gtag', () => ({ trackEvent }))
vi.mock('components/pages/home/overlay', () =>
  import('components/pages/home/overlay?css-prop')
)

const { REQUEST_OPTS, SNAPSHOT_DEMOS, shortUrl } = heroDemoRequests

const FRAME_MS = 16
const STEP_MS = 20
const MAX_STEPS = 1000
const MENU_CLOSE_MS = 150
const BRAND_SETTLE_MS = 600
const IDLE_MS = 2000
const EDITOR_WIDTH = 480
const TYPED_PROMPT = 'take screenshot of typed.example.com'

const savedFile = path => {
  const key = path.match(/([\w-]+)\.json$/)[1]
  const demo = SNAPSHOT_DEMOS[key]
  return {
    apiUrl: microlink.apiUrl(demo.url, REQUEST_OPTS[demo.vertical]),
    body: { status: 'success', data: { title: `saved ${key}` } },
    headers: { 'server-timing': 'total;dur=1' }
  }
}

let page
let live
let icons
let caret
let sharedUrls
let location

const placedAt = (node, offset = 0) => {
  const text = editor().textContent
  const before = page.document.createTreeWalker(editor())
  let start = 0
  for (let next = before.nextNode(); next !== node; next = before.nextNode()) {
    start += next.textContent.length
  }
  return Math.min(start + offset, text.length)
}

const textNodeIn = node =>
  page.document.createTreeWalker(node).nextNode() ?? node

const createRange = () => ({
  offset: null,
  setStart (node, offset) {
    this.offset = placedAt(node, offset)
  },
  setStartBefore (node) {
    this.offset = placedAt(textNodeIn(node))
  },
  setStartAfter (node) {
    this.offset = placedAt(textNodeIn(node), node.textContent.length)
  },
  selectNodeContents () {
    this.offset = editor().textContent.length
  },
  collapse () {}
})

const selection = {
  get rangeCount () {
    return caret === null ? 0 : 1
  },
  getRangeAt: () => ({
    endContainer: editor(),
    cloneRange: () => ({
      selectNodeContents () {},
      setEnd () {},
      toString: () => editor().textContent.slice(0, caret)
    })
  }),
  removeAllRanges () {},
  addRange: range => {
    caret = range.offset
  }
}

class FakeImage {
  get src () {
    return icons.at(-1)
  }

  set src (url) {
    icons.push(url)
    queueMicrotask(() => this.onload?.())
  }
}

const answer = async path => ({ ok: true, json: async () => savedFile(path) })

const dropsCaretWhenRewritten = node => {
  const { get, set } = Object.getOwnPropertyDescriptor(
    Object.getPrototypeOf(node),
    'innerHTML'
  )
  Object.defineProperty(node, 'innerHTML', {
    get,
    set (html) {
      set.call(node, html)
      if (caret !== null) caret = 0
    }
  })
}

const mountHero = async ({
  search = '',
  Component = Hero,
  fetch = answer,
  window
} = {}) => {
  location = { search, pathname: '/', hash: '' }
  page = await mountInFakeDom(<Component />, {
    enhance: node => {
      node.scrollWidth = EDITOR_WIDTH
      dropsCaretWhenRewritten(node)
    },
    window: {
      location,
      history: {
        state: null,
        replaceState: (state, title, url) => sharedUrls.push(url)
      },
      performance: globalThis.performance,
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
      requestAnimationFrame: run => setTimeout(run, FRAME_MS),
      cancelAnimationFrame: id => clearTimeout(id),
      matchMedia: () => ({ matches: false }),
      navigator: {},
      Image: FakeImage,
      NodeFilter: { SHOW_TEXT: 4 },
      getSelection: () => selection,
      fetch,
      ...window
    }
  })
  page.document.createRange = createRange
}

const mountHeroWithNothingSaved = async fetch => {
  vi.resetModules()
  const { default: Component } = await import(
    '../../../../../../src/components/pages/home/hero/index'
  )
  await mountHero({ Component, fetch })
}

const editor = () => page.byLabel('Tell Microlink what to do')
const prompt = () => editor().textContent.replace(/\u00a0/g, ' ')
const isStale = () =>
  page.all(node => 'data-stale' in node.attributes)[0].attributes[
    'data-stale'
  ] === 'true'

const until = async condition => {
  for (let step = 0; step < MAX_STEPS; step++) {
    if (condition()) return
    await page.wait(STEP_MS)
  }
  throw new Error(`the hero never got there, it shows "${prompt()}"`)
}

const showJson = () => page.click(browserTab(page, 'JSON'))

const typeInEditor = async (text, at = text.length) => {
  await page.focus(editor())
  editor().textContent = text
  caret = at
  await page.input(editor())
}

const typeAndRun = async text => {
  await typeInEditor(text)
  await page.press(editor(), 'Enter')
}

const productChip = () =>
  page.all(node => node.attributes['aria-label']?.endsWith('Change product'))[0]

const menuOptions = () => page.all(node => 'data-menuitem' in node.attributes)

const openMenu = async () => {
  await page.click(productChip(), () => {}, { stopPropagation () {} })
  await page.wait(FRAME_MS * 2)
}

const pick = async label => {
  await openMenu()
  const item = menuOptions().find(node => node.textContent === label)
  await page.click(item, () => {}, { stopPropagation () {} })
  await page.wait(MENU_CLOSE_MS)
}

const lastShared = () =>
  Object.fromEntries(new URLSearchParams(sharedUrls.at(-1).split('?')[1]))

beforeEach(() => {
  vi.useFakeTimers()
  live = []
  icons = []
  caret = null
  sharedUrls = []
  vi.spyOn(microlink, 'request').mockImplementation(
    url =>
      new Promise((resolve, reject) => {
        live.push({
          url,
          succeed: title => resolve({ status: 'success', data: { title } }),
          reject
        })
      })
  )
})

afterEach(async () => {
  await page.unmount()
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('the hero before anyone touches it', () => {
  test('opens on the first example with its saved result and no request', async () => {
    await mountHero()
    expect(prompt()).toBe(CYCLE[0])
    expect(page.text()).toContain('Saved markdown')
    expect(live).toEqual([])
  })

  test('types the next example, then shows its result behind a blur, for free', async () => {
    await mountHero()
    await showJson()
    await until(() => prompt() === CYCLE[1])
    expect(page.text()).toContain('Saved markdown')
    await until(isStale)
    await until(() => page.text().includes('saved screenshot'))
    expect(isStale()).toBe(true)
    await until(() => !isStale())
    expect(prompt()).toBe(CYCLE[1])
    expect(live).toEqual([])
  })

  test('keeps the end of the text in view while it types', async () => {
    await mountHero()
    editor().scrollLeft = 0
    await until(() => prompt() !== CYCLE[0])
    expect(editor().scrollLeft).toBe(EDITOR_WIDTH)
  })

  test('a visitor who opens the menu keeps the result on screen when a typed one was due', async () => {
    await mountHero()
    await showJson()
    await until(isStale)
    await openMenu()
    expect(isStale()).toBe(false)
    await page.wait(5000)
    expect(page.text()).toContain('Saved markdown')
    expect(prompt()).toBe(CYCLE[1])
  })

  test('a visitor who takes over while an example loads gets the last result back', async () => {
    await mountHeroWithNothingSaved(() => new Promise(() => {}))
    await showJson()
    await until(() => !page.text().includes('Saved markdown'))
    await openMenu()
    expect(page.text()).toContain('Saved markdown')
  })

  test('downloads each example once, ahead of time', async () => {
    const paths = []
    await mountHeroWithNothingSaved(path => {
      paths.push(path)
      return answer(path)
    })
    expect(paths).toEqual([])
    await page.wait(IDLE_MS)
    const keys = paths.map(path => path.match(/([\w-]+)\.json$/)[1])
    expect(keys).toEqual(
      expect.arrayContaining(['screenshot', 'instagram', 'xarticle', 'search'])
    )
    await until(() => prompt() === CYCLE[1])
    await page.wait(1000)
    expect(paths).toHaveLength(new Set(paths).size)
    expect(paths).toHaveLength(keys.length)
  })

  test('a shared link opens on its prompt and product, and does not type', async () => {
    await mountHero({ search: '?q=https://github.com&product=brand' })
    await showJson()
    await until(() => live.length > 0)
    expect(live.map(({ url }) => url)).toEqual(['https://github.com'])
    expect(productChip().attributes['aria-label']).toContain('Brand')
    await page.wait(10000)
    expect(prompt()).toBe('https://github.com')
  })
})

describe('the typing animation stays out of the way', () => {
  const LONGER_THAN_A_CYCLE_MS = 20000

  test('never starts for a visitor who prefers reduced motion', async () => {
    await mountHero({ window: { matchMedia: () => ({ matches: true }) } })
    await page.wait(LONGER_THAN_A_CYCLE_MS)
    expect(prompt()).toBe(CYCLE[0])
  })

  test('stops in a hidden tab and goes on when the tab is back', async () => {
    await mountHero()
    page.document.hidden = true
    await page.fireOnDocument('visibilitychange')
    await page.wait(LONGER_THAN_A_CYCLE_MS)
    expect(prompt()).toBe(CYCLE[0])
    page.document.hidden = false
    await page.fireOnDocument('visibilitychange')
    await until(() => prompt() === CYCLE[1])
  })

  test('stops off screen, goes on when back, and lets go of the page', async () => {
    const watching = new Set()
    class IntersectionObserver {
      constructor (onChange) {
        this.onChange = onChange
      }

      observe () {
        watching.add(this)
      }

      disconnect () {
        watching.delete(this)
      }
    }
    const scrollTo = async isIntersecting => {
      watching.forEach(({ onChange }) => onChange([{ isIntersecting }]))
      await page.wait(0)
    }
    await mountHero({ window: { IntersectionObserver } })
    await scrollTo(false)
    await page.wait(LONGER_THAN_A_CYCLE_MS)
    expect(prompt()).toBe(CYCLE[0])
    await scrollTo(true)
    await until(() => prompt() === CYCLE[1])
    expect(watching.size).toBeGreaterThan(0)
    await page.rerender(null)
    expect(watching.size).toBe(0)
  })
})

describe('the product menu', () => {
  test('opens on the current product and marks it', async () => {
    await mountHero()
    await openMenu()
    const current = menuOptions().filter(
      node => node.attributes['aria-current'] === 'true'
    )
    expect(current.map(node => node.textContent)).toEqual(['Markdown'])
    expect(page.document.activeElement).toBe(current[0])
  })

  test('Escape closes it and returns the focus to the chip', async () => {
    await mountHero()
    await openMenu()
    await page.fireOnDocument('keydown', { key: 'Escape' })
    await page.wait(MENU_CLOSE_MS)
    expect(menuOptions()).toEqual([])
    expect(page.document.activeElement).toBe(productChip())
  })

  test('a press outside closes it, a press inside does not', async () => {
    await mountHero()
    await openMenu()
    await page.fireOnDocument('mousedown', { target: menuOptions()[0] })
    await page.wait(MENU_CLOSE_MS)
    expect(menuOptions()).not.toEqual([])
    await page.fireOnDocument('mousedown', { target: editor() })
    await page.wait(MENU_CLOSE_MS)
    expect(menuOptions()).toEqual([])
  })

  test('is hidden from screen readers while it closes', async () => {
    const hiddenAncestor = node =>
      node &&
      (node.attributes?.['aria-hidden'] === 'true' ||
        hiddenAncestor(node.parentNode))
    await mountHero()
    await openMenu()
    expect(hiddenAncestor(menuOptions()[0])).toBeFalsy()
    await page.fireOnDocument('keydown', { key: 'Escape' })
    expect(hiddenAncestor(menuOptions()[0])).toBe(true)
  })
})

describe('writing a prompt', () => {
  test('focusing while it types completes the example, with the caret at its end', async () => {
    await mountHero()
    await showJson()
    await until(() => prompt() === CYCLE[1].slice(0, 6))
    await page.focus(editor())
    expect(prompt()).toBe(CYCLE[1])
    expect(caret).toBe(CYCLE[1].length)
    await page.wait(10000)
    expect(prompt()).toBe(CYCLE[1])
    expect(page.text()).toContain('saved screenshot')
    expect(live).toEqual([])
  })

  test('the caret stays where the visitor typed', async () => {
    await mountHero()
    const at = 'take scr'.length
    await typeInEditor(TYPED_PROMPT, at)
    expect(prompt()).toBe(TYPED_PROMPT)
    expect(caret).toBe(at)
  })

  test('Enter runs the prompt once and shares it', async () => {
    await mountHero()
    await showJson()
    await typeAndRun(TYPED_PROMPT)
    expect(live.map(({ url }) => url)).toEqual(['https://typed.example.com'])
    expect(lastShared()).toEqual({ q: TYPED_PROMPT })
    live[0].succeed('live result')
    await until(() => page.text().includes('live result'))
    expect(page.document.activeElement).not.toBe(editor())
  })

  test('stepping back through history runs again without reporting a result', async () => {
    await mountHero()
    await typeAndRun(TYPED_PROMPT)
    await page.run(() => live[0].succeed('live result'))
    const results = () =>
      trackEvent.mock.calls.filter(([name]) => name === 'hero run result')
    expect(results()).toHaveLength(1)

    trackEvent.mockClear()
    await page.click(page.byLabel('Go back'), () => {}, {
      stopPropagation () {}
    })
    await page.wait(1000)

    expect(trackEvent).toHaveBeenCalledWith('hero navigate history', {
      direction: expect.any(String)
    })
    expect(results()).toEqual([])
  })

  test('editing drops the running request and brings back the last result', async () => {
    await mountHero()
    await showJson()
    await typeAndRun(TYPED_PROMPT)
    expect(page.text()).not.toContain('Saved markdown')
    await typeInEditor(`${TYPED_PROMPT}/a`)
    expect(page.text()).toContain('Saved markdown')
    live[0].succeed('too late')
    await page.wait(1000)
    expect(page.text()).not.toContain('too late')
  })

  test('removing the URL leaves the action, keeps the focus and updates the link', async () => {
    await mountHero()
    await typeInEditor(TYPED_PROMPT)
    await page.blur(editor())
    await page.click(page.byLabel('Remove URL'), () => {}, {
      bubblesTo: editor()
    })
    expect(prompt()).toBe('take screenshot of ')
    expect(page.document.activeElement).toBe(editor())
    expect(caret).toBe('take screenshot of '.length)
    expect(lastShared().q).toBe('take screenshot of ')
  })

  test('removing the URL keeps the running request', async () => {
    await mountHero()
    await typeAndRun(TYPED_PROMPT)
    await page.click(page.byLabel('Remove URL'), () => {}, {
      bubblesTo: editor()
    })
    await page.run(() => live[0].succeed('Still wanted'))
    await showJson()
    expect(page.text()).toContain('Still wanted')
  })

  test('deleting the URL by hand is an edit like any other', async () => {
    await mountHero()
    await typeInEditor(TYPED_PROMPT)
    await pick('PDF')
    const shared = sharedUrls.length
    await typeInEditor('generate PDF of ')
    expect(sharedUrls).toHaveLength(shared)
  })

  test('only the remove button counts as a removal, and only once', async () => {
    await mountHero()
    await typeInEditor(TYPED_PROMPT)
    await page.click(page.byLabel('Remove URL'), () => {}, {
      bubblesTo: editor()
    })
    let shared = sharedUrls.length
    await typeInEditor('take screenshot of ab')
    expect(sharedUrls).toHaveLength(shared)
    await page.click(editor())
    shared = sharedUrls.length
    await typeInEditor('take screenshot of a')
    expect(sharedUrls).toHaveLength(shared)
  })
})

describe('picking a product', () => {
  test('typing after a pick reads the product from the words again', async () => {
    await mountHero()
    await pick('PDF')
    await typeAndRun(TYPED_PROMPT)
    expect(productChip().attributes['aria-label']).toContain('Screenshot')
  })

  test('a shared product decides what the field highlights', async () => {
    await mountHero({ search: '?q=typed.example.com+pdf&product=screenshot' })
    expect(page.all(node => 'data-prompt-action' in node.attributes)).toEqual(
      []
    )
  })

  test('fills in its example URL and shows the start of the prompt', async () => {
    await mountHero()
    editor().scrollLeft = EDITOR_WIDTH
    await pick('PDF')
    expect(prompt()).toBe(`generate PDF of ${shortUrl(DEFAULT_URLS.pdf)}`)
    expect(editor().scrollLeft).toBe(0)
    expect(lastShared().product).toBe('pdf')
    await typeInEditor(TYPED_PROMPT)
    await page.blur(editor())
    expect(editor().scrollLeft).toBe(EDITOR_WIDTH)
  })

  test('shows the start again when the pick changes nothing', async () => {
    await mountHero()
    await pick('PDF')
    editor().scrollLeft = EDITOR_WIDTH
    await pick('PDF')
    expect(editor().scrollLeft).toBe(0)
  })

  test('keeps a URL the visitor typed', async () => {
    await mountHero()
    await typeInEditor(TYPED_PROMPT)
    await pick('PDF')
    expect(prompt()).toBe('generate PDF of typed.example.com')
    expect(live.map(({ url }) => url)).toEqual(['https://typed.example.com'])
  })

  test('search keeps a URL the visitor typed', async () => {
    await mountHero()
    await typeInEditor(TYPED_PROMPT)
    await pick('Search')
    expect(prompt()).toBe('search the web of typed.example.com')
  })

  test('keeps a URL named inside a search', async () => {
    await mountHero()
    await typeInEditor('search the web for typed.example.com')
    await pick('PDF')
    expect(prompt()).toBe('generate PDF of typed.example.com')
  })

  test('search needs no URL', async () => {
    await mountHero()
    await pick('Search')
    expect(prompt()).toBe('search the web')
    expect(live).toEqual([])
  })
})

describe('the address chip', () => {
  test('takes the brand of the typed domain without rewriting the text', async () => {
    await mountHero()
    await typeInEditor('take screenshot of chip.example.com')
    const [text] = editor().childNodes
    await page.wait(BRAND_SETTLE_MS)
    expect(page.props(editor()).style['--prompt-url-icon']).toContain(
      'chip.example.com'
    )
    expect(editor().childNodes[0]).toBe(text)
  })

  test('a private address is never looked up', async () => {
    await mountHero()
    await typeInEditor('take screenshot of wiki.internal')
    await page.wait(BRAND_SETTLE_MS)
    expect(icons.filter(url => url.includes('wiki.internal'))).toEqual([])
  })

  test('a search never looks up a domain', async () => {
    await mountHero()
    await typeInEditor('search the web for searched.example.com')
    await page.wait(BRAND_SETTLE_MS)
    expect(icons.filter(url => url.includes('searched.example.com'))).toEqual(
      []
    )
  })
})

describe('going back and forward', () => {
  test('returns to an earlier run, and stops at both ends', async () => {
    await mountHero()
    const isOff = label => page.props(page.byLabel(label)).disabled
    expect([isOff('Go back'), isOff('Go forward')]).toEqual([true, true])
    await typeAndRun('generate PDF of raycast.com')
    expect([isOff('Go back'), isOff('Go forward')]).toEqual([false, true])
    await page.click(page.byLabel('Go back'))
    expect(prompt()).toBe(CYCLE[0])
    expect(lastShared().q).toBe(CYCLE[0])
    expect([isOff('Go back'), isOff('Go forward')]).toEqual([true, false])
    await page.click(page.byLabel('Go forward'))
    expect(prompt()).toBe('generate PDF of raycast.com')
    expect(derive(prompt()).vertical).toBe('pdf')
  })
})
