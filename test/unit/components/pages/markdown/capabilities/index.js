import React, { StrictMode, act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Capabilities } from '../../../../../../src/components/pages/markdown/capabilities'
import { SAVED_EXAMPLE } from '../../../../../../src/components/pages/markdown/saved-example'
import {
  countWords,
  estimateTokens,
  formatCompactNumber
} from '../../../../../../src/components/pages/markdown/shared'
import { stubApiRequests } from '../../../../../utils/api-requests'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('components/pages/markdown/capabilities/capability-list', () => ({
  CapabilityList: () => null
}))

const LABEL = 'Saved excerpt'
const OTHER_URL = 'https://example.com/a?b=1&c=2'
const LONGEST_OLD_DELAY_MS = 120000
const BLUR_MS = 200
const REFOCUS_MS = 50
const COUNT_MS = 2000
const MID_COUNT_MS = 100

const counts = text =>
  `${formatCompactNumber(countWords(text))} words · ` +
  `${formatCompactNumber(estimateTokens(text))} tokens`

let requests
let page

const mediaQuery = matches => () => ({
  matches,
  addEventListener () {},
  removeEventListener () {}
})

class AlwaysVisibleObserver {
  constructor (callback) {
    this.callback = callback
  }

  observe () {
    this.callback([{ isIntersecting: true }])
  }

  unobserve () {}

  disconnect () {}
}

const mount = async (element = <Capabilities />) => {
  page = await mountInFakeDom(element, {
    window: {
      matchMedia: mediaQuery(false),
      IntersectionObserver: AlwaysVisibleObserver
    }
  })
}

const input = () => page.byLabel('Source URL')
const panes = () =>
  page.all(node => node.nodeName === 'PRE').map(node => node.textContent)
const labels = () => page.text().split(LABEL).length - 1
const pairs = () =>
  requests
    .map(({ url, kind }) => `${kind} ${url}`)
    .sort((a, b) => (a < b ? -1 : 1))
const pairFor = url => [`html ${url}`, `markdown ${url}`]
const requestOf = (kind, from = 0) =>
  requests.slice(from).find(request => request.kind === kind)
const settle = async callback => {
  await act(async () => callback())
  await page.wait(COUNT_MS)
}
const enter = async url => {
  await page.focus(input())
  await page.type(input(), url)
  await page.press(input(), 'Enter')
  await page.wait(BLUR_MS)
}

const expectExcerpt = () => {
  const [markdown, html] = panes()
  expect(markdown.trimEnd()).toBe(SAVED_EXAMPLE.markdown)
  expect(html).toBe(SAVED_EXAMPLE.html)
  expect(labels()).toBe(2)
}

const expectEmpty = () => {
  expect(panes()).toEqual(['', ''])
  expect(labels()).toBe(0)
  expect(page.text()).not.toContain('tokens')
}

beforeEach(async () => {
  vi.useFakeTimers()
  requests = stubApiRequests()
  await mount()
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('before the visitor does anything', () => {
  test('shows both halves of the excerpt with their real counts', async () => {
    await page.wait(MID_COUNT_MS)
    expectExcerpt()
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
    expect(page.text()).toContain(counts(SAVED_EXAMPLE.markdown))
    expect(page.text()).toContain(counts(SAVED_EXAMPLE.html))
  })

  test('never calls the API when it is on screen, however long', async () => {
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
    expectExcerpt()
  })

  test('never calls the API when React mounts it twice', async () => {
    await page.unmount()
    await mount(
      <StrictMode>
        <Capabilities />
      </StrictMode>
    )
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
    expectExcerpt()
  })

  test('serves the excerpt, its counts and its labels in the first HTML', () => {
    const html = renderMarkup(<Capabilities />)
    const text = html.replace(/<!-- -->/g, '')
    expect(html.split(LABEL)).toHaveLength(3)
    expect(html).toContain(
      '## llvmpipe compiles the graphics pipeline to machine code'
    )
    expect(html).toContain('&lt;h2 id=&quot;llvmpipe-compiles')
    expect(text).toContain(counts(SAVED_EXAMPLE.markdown))
    expect(text).toContain(counts(SAVED_EXAMPLE.html))
    expect(html).not.toContain('role="alert"')
    expect(html).not.toContain('role="status"')
    expect(html).not.toContain('request limit')
    expect(html).toContain('It is not a live API result.')
    expect(html).not.toContain('80%')
  })
})

describe('actions that must not call the API', () => {
  test.each([0, 100, 350, 900, 3000])(
    'focusing and leaving the field %i ms after it appears',
    async ms => {
      await page.wait(ms)
      await page.focus(input())
      expect(requests).toEqual([])
      await page.blur(input())
      await page.wait(LONGEST_OLD_DELAY_MS)
      expect(requests).toEqual([])
      expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
      expectExcerpt()
    }
  )

  test('Escape drops the draft and keeps the URL of the output', async () => {
    await page.focus(input())
    await page.type(input(), 'example.com/draft')
    await page.press(input(), 'Escape')
    expect(page.document.activeElement).toBeNull()
    await page.wait(BLUR_MS)
    expect(requests).toEqual([])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
  })

  test('an http address keeps its scheme in the field and the request', async () => {
    await page.focus(input())
    await page.type(input(), 'http://plain.example/')
    expect(input().value).toBe('http://plain.example/')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(requests.map(request => request.url)).toContain(
      'http://plain.example/'
    )
  })

  test('Escape, then focusing again at once, drops the draft', async () => {
    await page.focus(input())
    await page.type(input(), 'example.com/draft')
    await page.press(input(), 'Escape')
    await page.focus(input())
    await page.wait(BLUR_MS)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(requests).toEqual([])
  })

  test('leaving the page with a draft', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await page.unmount()
    await page.wait(BLUR_MS)
    expect(requests).toEqual([])
  })

  test.each(['blur', 'Enter'])('an empty field on %s', async how => {
    await page.focus(input())
    await page.type(input(), '')
    if (how === 'blur') await page.blur(input())
    else await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(requests).toEqual([])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
  })
})

describe('actions that send one pair of requests', () => {
  test('Enter on the saved URL replaces the excerpt with a live result', async () => {
    await page.focus(input())
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(pairs()).toEqual(pairFor(SAVED_EXAMPLE.url))
    expectExcerpt()

    await settle(() => {
      requestOf('markdown').succeed({ markdown: 'live text' })
      requestOf('html').succeed({ html: '<p>live text</p>' })
    })
    expect(panes().map(text => text.trimEnd())).toEqual([
      'live text',
      '<p>live text</p>'
    ])
    expect(labels()).toBe(0)
    expect(page.text()).toContain(counts('live text'))
    expect(page.text()).toContain(counts('<p>live text</p>'))
  })

  test('the counts match the output after two quick results', async () => {
    await enter(SAVED_EXAMPLE.url)
    await act(async () => {
      requestOf('markdown').succeed({ markdown: 'live text' })
      requestOf('html').succeed({ html: '<p>live text</p>' })
    })
    await enter(SAVED_EXAMPLE.url)
    await settle(() => {
      requestOf('markdown', 2).succeed({ markdown: SAVED_EXAMPLE.markdown })
      requestOf('html', 2).succeed({ html: SAVED_EXAMPLE.html })
    })
    expect(labels()).toBe(0)
    expect(page.text()).toContain(counts(SAVED_EXAMPLE.markdown))
    expect(page.text()).toContain(counts(SAVED_EXAMPLE.html))
  })

  test('Enter on a new URL hides the excerpt while it loads', async () => {
    await enter(OTHER_URL)
    expect(pairs()).toEqual(pairFor(OTHER_URL))
    expectEmpty()
    expect(page.byLabel('Loading markdown')).toBeDefined()
    expect(page.byLabel('Loading HTML')).toBeDefined()
    expect(input().value).toBe('example.com/a')

    await act(async () => {
      requestOf('markdown').succeed({ markdown: 'live text' })
      requestOf('html').succeed({ html: '<p>live text</p>' })
    })
    expect(page.text().split('0 words · 0 tokens')).toHaveLength(3)
  })

  test('leaving the field with a new URL', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(pairs()).toEqual(pairFor(OTHER_URL))
  })

  test('leaving the field with a new URL typed right after Escape', async () => {
    await page.focus(input())
    await page.press(input(), 'Escape')
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(pairs()).toEqual(pairFor(OTHER_URL))
  })

  test('leaving an unchanged URL with a query, then coming back at once', async () => {
    await enter(OTHER_URL)
    await page.focus(input())
    await page.blur(input())
    await page.wait(REFOCUS_MS)
    await page.focus(input())
    await page.wait(BLUR_MS)
    expect(`https://${input().value}`).toBe(OTHER_URL)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(input().value).toBe('example.com/a')
    expect(pairs()).toEqual(pairFor(OTHER_URL))
  })

  test.each([
    ['Markdown', '', '<p>live</p>'],
    ['HTML', 'live text', '']
  ])(
    'an empty %s answer does not leave the excerpt behind',
    async (_, markdown, html) => {
      await enter(SAVED_EXAMPLE.url)
      await settle(() => {
        requestOf('markdown').succeed({ markdown })
        requestOf('html').succeed({ html })
      })
      expect(panes().map(text => text.trimEnd())).toEqual([markdown, html])
      expect(labels()).toBe(0)
    }
  )
})

describe('when a request the visitor made fails', () => {
  const failures = {
    'the Markdown request': () => {
      requestOf('markdown').fail()
      requestOf('html').succeed({ html: '<p>new</p>' })
    },
    'the HTML request, while the Markdown one works': () => {
      requestOf('markdown').succeed({ markdown: 'new' })
      requestOf('html').fail()
    },
    'a request the browser stops': () => {
      requestOf('markdown').reject(new DOMException('offline', 'AbortError'))
      requestOf('html').succeed({ html: '<p>new</p>' })
    },
    'the network': () => {
      requestOf('markdown').reject(new TypeError('offline'))
      requestOf('html').reject(new TypeError('offline'))
    }
  }

  test.each(Object.entries(failures))('%s', async (_, failWith) => {
    await enter(OTHER_URL)
    await settle(failWith)
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(page.byLabel('Error').textContent).toMatch(
      /daily request limit|offline/
    )
    expectEmpty()
    expect(page.byLabel('Loading markdown')).toBeUndefined()
    expect(page.byLabel('Loading HTML')).toBeUndefined()

    await page.click(page.byLabel('Dismiss error'))
    expect(page.byLabel('Error')).toBeUndefined()
    expectEmpty()
    expect(input().value).toBe('example.com/a')
    expect(requests).toHaveLength(2)
  })

  test.each([
    ['markdown', 'markdown'],
    ['markdown', 'html'],
    ['html', 'markdown'],
    ['html', 'html']
  ])(
    'the %s request, when the %s one finishes first',
    async (failing, first) => {
      const finish = kind =>
        settle(() => {
          if (kind === failing) requestOf(kind).fail()
          else requestOf(kind).succeed({ [kind]: 'new' })
        })
      await enter(OTHER_URL)

      await finish(first)
      expectEmpty()
      expect(page.byLabel('Error')).toBeUndefined()
      expect(page.byLabel('Loading markdown')).toBeDefined()
      expect(page.byLabel('Loading HTML')).toBeDefined()

      await finish(first === 'html' ? 'markdown' : 'html')
      expectEmpty()
      expect(page.byLabel('Error')).toBeDefined()
      expect(page.byLabel('Loading markdown')).toBeUndefined()
      expect(page.byLabel('Loading HTML')).toBeUndefined()
    }
  )

  test('a live result stays if the same URL then fails', async () => {
    await enter(OTHER_URL)
    await settle(() => {
      requestOf('markdown').succeed({ markdown: 'live text' })
      requestOf('html').succeed({ html: '<p>live text</p>' })
    })
    await enter(OTHER_URL)
    await settle(() => {
      requestOf('markdown', 2).fail()
      requestOf('html', 2).fail()
    })
    expect(page.byLabel('Error')).toBeDefined()
    await page.click(page.byLabel('Dismiss error'))
    expect(panes().map(text => text.trimEnd())).toEqual([
      'live text',
      '<p>live text</p>'
    ])
    expect(page.text()).toContain(counts('live text'))
    expect(labels()).toBe(0)
  })

  test('the next request clears the error', async () => {
    await enter(OTHER_URL)
    await settle(failures['the network'])
    await enter('https://example.com/next')
    expect(page.byLabel('Error')).toBeUndefined()
    expect(page.byLabel('Loading markdown')).toBeDefined()
  })

  test('the saved URL keeps its excerpt and its labels', async () => {
    await enter(SAVED_EXAMPLE.url)
    await settle(failures['the HTML request, while the Markdown one works'])
    expect(page.byLabel('Error').textContent).toContain(
      'reached your daily request limit'
    )
    await page.click(page.byLabel('Dismiss error'))
    expectExcerpt()
  })
})

test.each([
  ['answers', (request, data) => request.succeed(data)],
  ['answers with an error', request => request.fail()],
  ['fails', request => request.reject(new TypeError('offline'))]
])('a replaced pair changes nothing if it %s', async (_, finish) => {
  await enter('https://example.com/first')
  await enter(OTHER_URL)
  expect(requests.map(({ signal }) => signal.aborted)).toEqual([
    true,
    true,
    false,
    false
  ])

  await settle(() => {
    finish(requestOf('markdown'), { markdown: 'first page' })
    finish(requestOf('html'), { html: '<p>first page</p>' })
  })
  expectEmpty()
  expect(page.byLabel('Error')).toBeUndefined()
  expect(page.byLabel('Loading markdown')).toBeDefined()

  await settle(() => {
    requestOf('markdown', 2).succeed({ markdown: 'second page' })
    requestOf('html', 2).succeed({ html: '<p>second page</p>' })
  })
  expect(panes().map(text => text.trimEnd())).toEqual([
    'second page',
    '<p>second page</p>'
  ])
})

test('a click in the viewer leaves the field, a click on the field does not', async () => {
  const ancestors = node => (node ? [node, ...ancestors(node.parentNode)] : [])
  const viewer = ancestors(input()).find(node => page.props(node).onClick)
  const clickOn = target =>
    act(async () => page.props(viewer).onClick({ target }))

  await page.focus(input())
  await page.type(input(), 'example.com/a?b=1')
  await clickOn(input())
  expect(input().value).toBe('example.com/a?b=1')
  await clickOn(viewer)
  expect(input().value).toBe('example.com/a')
})
