import React, { StrictMode, act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/markdown/hero'
import { AGENT_TASK } from '../../../../../../src/helpers/agent-prompt'
import { SAVED_EXAMPLE } from '../../../../../../src/components/pages/markdown/saved-example'
import { stubApiRequests } from '../../../../../utils/api-requests'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'
import {
  browserTab,
  openedRequest,
  selectedBrowserTab
} from '../../../../../utils/browser-tabs'
import {
  lastQuery,
  optionCheckbox,
  setOption
} from '../../../../../utils/option-toggles'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/pages/markdown/hero/intro', () => ({
  HeroIntro: () => null
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: ({ activeTab, headers, prompt }) => {
    if (activeTab === 'prompt') return prompt
    return activeTab !== 'browser' && headers ? 'Response details' : null
  }
}))

const LABEL = 'Saved excerpt'
const OTHER_URL = 'https://example.com/a?b=1&c=2'
const LONGEST_OLD_DELAY_MS = 120000
const BLUR_MS = 200
const REFOCUS_MS = 50
const SLOW_CLICK_MS = 400
const STREAM_MS = 10000
const SAVED_TEXT = SAVED_EXAMPLE.markdown
const SAVED_HEADING =
  '## llvmpipe compiles the graphics pipeline to machine code'

let requests
let onRequestTiming
let page

const mount = async (element = <Hero onRequestTiming={onRequestTiming} />) => {
  page = await mountInFakeDom(element, {
    window: { matchMedia: () => ({ matches: false }) }
  })
}

const input = () => page.byLabel('Browser address bar')
const pane = () => page.all(node => node.nodeName === 'PRE')[0].textContent
const urls = () => requests.map(({ url }) => url)
const settle = async callback => {
  await act(async () => callback())
  await page.wait(STREAM_MS)
}
const holdUntilRequestsFail = async () => {
  await page.wait(SLOW_CLICK_MS)
  await settle(() => requests.forEach(request => request.fail()))
}
const enter = async url => {
  await page.focus(input())
  await page.type(input(), url)
  await page.press(input(), 'Enter')
  await page.wait(BLUR_MS)
}

beforeEach(async () => {
  vi.useFakeTimers()
  requests = stubApiRequests()
  onRequestTiming = vi.fn()
  await mount()
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('before the visitor does anything', () => {
  test('shows the whole saved excerpt and its URL, with no saved label', async () => {
    expect(pane().trimEnd()).toBe(SAVED_TEXT)
    expect(page.text()).not.toContain(LABEL)
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
  })

  test('never calls the API, however long the page stays open', async () => {
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
    expect(onRequestTiming).not.toHaveBeenCalled()
    expect(pane().trimEnd()).toBe(SAVED_TEXT)
    expect(page.byLabel('Recent URLs')).toBeUndefined()
  })

  test('never calls the API when React mounts it twice', async () => {
    await page.unmount()
    await mount(
      <StrictMode>
        <Hero onRequestTiming={onRequestTiming} />
      </StrictMode>
    )
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toEqual([])
    expect(pane().trimEnd()).toBe(SAVED_TEXT)
  })

  test('the Prompt tab names the markdown task and the URL on screen', async () => {
    await page.click(browserTab(page, 'Prompt'))
    expect(page.byLabel('Copy prompt')).toBeDefined()
    expect(page.text()).toContain(`${AGENT_TASK.markdown} ${SAVED_EXAMPLE.url}`)
    expect(page.text()).not.toContain('undefined')
  })

  test('serves the excerpt without a saved label in the first HTML', () => {
    const html = renderMarkup(<Hero onRequestTiming={onRequestTiming} />)
    expect(html).toContain(SAVED_HEADING)
    expect(html).toContain(SAVED_TEXT.split('\n').at(-1))
    expect(html).not.toContain(LABEL)
    expect(html).not.toContain('role="alert"')
    expect(html).not.toContain('role="status"')
    expect(html).not.toContain('request limit')
  })
})

describe('actions that must not call the API', () => {
  test('focusing and leaving the field, at any moment', async () => {
    for (const ms of [0, 1000, 4000, 9000]) {
      await page.wait(ms)
      await page.focus(input())
      await page.blur(input())
      await page.wait(BLUR_MS)
    }
    expect(requests).toEqual([])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
    expect(page.byLabel('Recent URLs')).toBeUndefined()
  })

  test('Escape drops the draft and keeps the URL of the output', async () => {
    await page.focus(input())
    await page.type(input(), 'example.com/draft')
    await page.press(input(), 'Escape')
    expect(page.document.activeElement).toBeNull()
    await page.wait(BLUR_MS)
    expect(requests).toEqual([])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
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

  test('a second focus, a blur of an unfocused field, and a disabled control do not run', async () => {
    const field = input()
    await page.focus(field)
    await page.focus(field)
    expect(field.focusRuns).toBe(1)
    await page.blur(field)
    await page.blur(field)
    expect(field.blurRuns).toBe(1)

    const back = page.byLabel('Go back')
    await page.click(back)
    expect(back.clickRuns).toBeUndefined()
    expect(requests).toEqual([])
  })

  test('back and forward with nowhere to go', async () => {
    const back = page.byLabel('Go back')
    const forward = page.byLabel('Go forward')
    expect(page.props(back).disabled).toBe(true)
    expect(page.props(forward).disabled).toBe(true)
    await page.click(back)
    await page.click(forward)
    await act(async () => {
      page.props(back).onClick({ target: back })
      page.props(forward).onClick({ target: forward })
    })
    expect(requests).toEqual([])
  })
})

describe('actions that call the API once', () => {
  test('Enter on the saved URL replaces the excerpt with a live result', async () => {
    await page.focus(input())
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_EXAMPLE.url])
    expect(pane().trimEnd()).toBe(SAVED_TEXT)

    await settle(() => requests[0].succeed({ markdown: 'live text' }))
    expect(pane().trimEnd()).toBe('live text')
    expect(onRequestTiming).toHaveBeenCalledTimes(1)
  })

  test('the request and the globe use the API markdown parameter', async () => {
    await page.focus(input())
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    const [query] = globalThis.__fetchApi.mock.calls[0]
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      markdown: '',
      meta: 'false',
      url: SAVED_EXAMPLE.url
    })
    expect(await openedRequest(page)).toBe(`https://api.microlink.io?${query}`)
  })

  test('a live answer equal to the excerpt still drops the label', async () => {
    await enter(SAVED_EXAMPLE.url)
    await settle(() => requests[0].succeed({ markdown: SAVED_TEXT }))
    expect(pane().trimEnd()).toBe(SAVED_TEXT)
  })

  test('an empty live answer does not leave the excerpt behind', async () => {
    await enter(SAVED_EXAMPLE.url)
    await settle(() => requests[0].succeed({}))
    expect(pane()).toBe('')
  })

  test('a null live answer does not leave the excerpt behind', async () => {
    await enter(SAVED_EXAMPLE.url)
    await settle(() => requests[0].succeed({ markdown: null }))
    expect(pane()).toBe('')
  })

  test('a markdown value that is not text is shown as JSON', async () => {
    await enter(OTHER_URL)
    await settle(() => requests[0].succeed({ markdown: { title: 'live' } }))
    expect(pane().trimEnd()).toBe('{"title":"live"}')
  })

  test('Enter on a new URL hides the excerpt while it loads', async () => {
    await enter(OTHER_URL)
    expect(urls()).toEqual([OTHER_URL])
    expect(pane()).toBe('')
    expect(page.byLabel('Loading markdown')).toBeDefined()
    expect(input().value).toBe('example.com/a')

    await act(async () => requests[0].succeed({ markdown: 'word '.repeat(99) }))
    await page.wait(100)
    expect(pane().length).toBeGreaterThan(0)
    expect(pane().length).toBeLessThan(400)
    await page.wait(STREAM_MS)
    expect(pane().trimEnd()).toBe('word '.repeat(99).trimEnd())
    expect(page.byLabel('Loading markdown')).toBeUndefined()
  })

  test('leaving the field with a new URL', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([OTHER_URL])
  })

  test('leaving the field with a new URL typed right after Escape', async () => {
    await page.focus(input())
    await page.press(input(), 'Escape')
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([OTHER_URL])
  })

  test('choosing a URL from the history, the saved one included', async () => {
    await page.focus(input())
    const options = () => page.all(node => node.attributes.role === 'option')
    expect(`https://${options()[0].textContent}`).toBe(SAVED_EXAMPLE.url)
    await page.click(options()[0])
    expect(page.document.activeElement).toBeNull()
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_EXAMPLE.url])
  })

  test('back and forward request the URL they show', async () => {
    await enter(OTHER_URL)
    await settle(() => requests[0].succeed({ markdown: 'other page' }))

    await page.click(page.byLabel('Go back'))
    expect(urls()).toEqual([OTHER_URL, SAVED_EXAMPLE.url])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
    expect(pane()).toBe('')
    await settle(() => requests[1].succeed({ markdown: 'live saved page' }))
    expect(pane().trimEnd()).toBe('live saved page')

    await page.click(page.byLabel('Go forward'))
    expect(urls()).toEqual([OTHER_URL, SAVED_EXAMPLE.url, OTHER_URL])
  })

  test('the first Headers tab click', async () => {
    const nerd = () => browserTab(page, 'Headers')
    await page.click(nerd())
    expect(urls()).toEqual([SAVED_EXAMPLE.url])

    await page.click(browserTab(page, 'Rendered'))
    await page.click(nerd())
    expect(requests).toHaveLength(1)

    await settle(() => requests[0].succeed({ markdown: 'live text' }))
    expect(pane().trimEnd()).toBe('live text')
    expect(page.text()).toContain('Response details')
    expect(page.byLabel('Copy headers')).toBeDefined()

    await page.click(browserTab(page, 'Rendered'))
    await page.click(nerd())
    expect(requests).toHaveLength(1)
  })

  test('the browser tab after a request that failed', async () => {
    await page.click(browserTab(page, 'Headers'))
    await settle(() => requests[0].fail())
    await page.click(browserTab(page, 'Rendered'))
    expect(requests).toHaveLength(1)
    expect(selectedBrowserTab(page)).toBe('Rendered')
  })

  test.each([
    ['clicked', undefined],
    ['clicked slowly', holdUntilRequestsFail]
  ])(
    'the Headers tab %s while a new URL is still a draft',
    async (_, whileHeld) => {
      await page.focus(input())
      await page.type(input(), OTHER_URL)
      await page.click(browserTab(page, 'Headers'), whileHeld)
      await page.wait(BLUR_MS)
      expect(urls()).toEqual([OTHER_URL])
      expect(selectedBrowserTab(page)).toBe('Headers')
      expect(page.byLabel('Recent URLs')).toBeUndefined()
    }
  )

  test('the Headers tab clicked while the field is empty', async () => {
    await page.focus(input())
    await page.type(input(), '')
    await page.click(browserTab(page, 'Headers'))
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_EXAMPLE.url])
    expect(`https://${input().value}`).toBe(SAVED_EXAMPLE.url)
  })

  test('the browser tab picked while a new URL is still a draft', async () => {
    await page.click(browserTab(page, 'Headers'))
    await settle(() => requests[0].succeed({ markdown: 'live text' }))
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.click(browserTab(page, 'Rendered'))
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_EXAMPLE.url, OTHER_URL])
    expect(selectedBrowserTab(page)).toBe('Rendered')
  })

  test.each(['Go back', 'Go forward'])(
    'a slow click on %s does not also send the draft',
    async label => {
      await enter('https://example.com/first')
      await enter(OTHER_URL)
      await page.click(page.byLabel('Go back'))
      requests.length = 0
      await page.focus(input())
      await page.type(input(), 'example.com/draft')
      await page.click(page.byLabel(label), holdUntilRequestsFail)
      await page.wait(BLUR_MS)
      const url = label === 'Go back' ? SAVED_EXAMPLE.url : OTHER_URL
      expect(urls()).toEqual([url])
      expect(page.document.activeElement).toBeNull()
      expect(page.byLabel('Recent URLs')).toBeUndefined()
    }
  )

  test('Enter, then focusing again at once', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.press(input(), 'Enter')
    await page.focus(input())
    await page.wait(BLUR_MS)
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([OTHER_URL])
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
    expect(urls()).toEqual([OTHER_URL])
  })

  test('a visitor who starts while the field is glowing', async () => {
    await page.wait(4000)
    await enter(OTHER_URL)
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(urls()).toEqual([OTHER_URL])
    expect(input().value).toBe('example.com/a')
  })
})

describe('when a request the visitor made fails', () => {
  const failures = [
    ['an API error', request => request.fail(), 'daily request limit'],
    [
      'a network error',
      request => request.reject(new TypeError('offline')),
      'offline'
    ],
    [
      'a request the browser stops',
      request => request.reject(new DOMException('stopped', 'AbortError')),
      'stopped'
    ]
  ]

  test.each(failures)('%s on a new URL', async (_, failWith, message) => {
    await enter(OTHER_URL)
    await settle(() => failWith(requests[0]))
    expect(page.byLabel('Error').textContent).toContain(message)
    expect(pane()).toBe('')
    expect(page.byLabel('Loading markdown')).toBeUndefined()

    await page.click(page.byLabel('Dismiss error'))
    expect(page.byLabel('Error')).toBeUndefined()
    expect(pane()).toBe('')
    expect(input().value).toBe('example.com/a')
    expect(requests).toHaveLength(1)
  })

  test('the rate limit error stays until it is dismissed', async () => {
    await enter(OTHER_URL)
    await settle(() => requests[0].fail('ERATE', 429))
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(page.byLabel('Error').textContent).toContain(
      'reached your daily request limit'
    )
  })

  test('the saved URL keeps its excerpt', async () => {
    await enter(SAVED_EXAMPLE.url)
    await settle(() => requests[0].fail())
    expect(page.byLabel('Error')).toBeDefined()
    await page.click(page.byLabel('Dismiss error'))
    expect(pane().trimEnd()).toBe(SAVED_TEXT)
  })

  test('a live result stays if the same URL then fails', async () => {
    await enter(OTHER_URL)
    await settle(() => requests[0].succeed({ markdown: 'live text' }))
    await enter(OTHER_URL)
    expect(pane().trimEnd()).toBe('live text')
    await settle(() => requests[1].fail())
    expect(page.byLabel('Error')).toBeDefined()
    await page.click(page.byLabel('Dismiss error'))
    expect(pane().trimEnd()).toBe('live text')
  })

  test('the next request clears the error', async () => {
    await enter(OTHER_URL)
    await settle(() => requests[0].fail())
    await enter('https://example.com/next')
    expect(page.byLabel('Error')).toBeUndefined()
    expect(page.byLabel('Loading markdown')).toBeDefined()
  })

  test('old response details are not kept for the new URL', async () => {
    await page.click(browserTab(page, 'Headers'))
    await settle(() => requests[0].succeed({ markdown: 'live text' }))
    await enter(OTHER_URL)
    await settle(() => requests[1].fail())
    await page.click(page.byLabel('Dismiss error'))
    expect(selectedBrowserTab(page)).toBe('Headers')
    expect(page.text()).not.toContain('Response details')
    await page.click(browserTab(page, 'Rendered'))
    await page.click(browserTab(page, 'Headers'))
    expect(page.text()).not.toContain('Response details')
    expect(urls()).toEqual([SAVED_EXAMPLE.url, OTHER_URL, OTHER_URL])
  })
})

test.each([
  ['answers', request => request.succeed({ markdown: 'first page' })],
  ['answers with an error', request => request.fail()],
  ['fails', request => request.reject(new TypeError('offline'))]
])('a replaced request changes nothing if it %s', async (_, finish) => {
  await enter('https://example.com/first')
  await enter(OTHER_URL)
  expect(requests[0].signal.aborted).toBe(true)

  await settle(() => finish(requests[0]))
  expect(pane()).toBe('')
  expect(page.byLabel('Error')).toBeUndefined()
  expect(page.byLabel('Loading markdown')).toBeDefined()
  expect(onRequestTiming).not.toHaveBeenCalled()

  await settle(() => requests[1].succeed({ markdown: 'second page' }))
  expect(pane().trimEnd()).toBe('second page')
})

test('unmounting during a request aborts it', async () => {
  await enter(OTHER_URL)
  await page.unmount()
  expect(requests[0].signal.aborted).toBe(true)
})

describe('markdown options', () => {
  const checkbox = name => optionCheckbox(page, name)
  const toggle = (name, checked) => setOption(page, name, checked)

  test('start checked and call nothing until changed', async () => {
    for (const name of ['toc', 'images', 'links']) {
      expect(page.props(checkbox(name)).checked).toBe(true)
    }
    await page.wait(LONGEST_OLD_DELAY_MS)
    expect(requests).toHaveLength(0)
  })

  test('unchecking one asks for the current URL without it', async () => {
    await toggle('toc', false)
    await page.wait(BLUR_MS)
    expect(urls()).toEqual([SAVED_EXAMPLE.url])
    expect(lastQuery()).toEqual({
      'markdown.toc': 'false',
      meta: 'false',
      url: SAVED_EXAMPLE.url
    })
    expect(page.props(checkbox('toc')).checked).toBe(false)

    await settle(() => requests[0].succeed({ markdown: 'no toc' }))
    expect(pane().trimEnd()).toBe('no toc')
  })

  test('the next URL keeps the options and the globe shows them', async () => {
    await toggle('images', false)
    await toggle('links', false)
    expect(requests[0].signal.aborted).toBe(true)
    await enter(OTHER_URL)
    expect(lastQuery()).toEqual({
      'markdown.images': 'false',
      'markdown.links': 'false',
      meta: 'false',
      url: OTHER_URL
    })
    const [query] = globalThis.__fetchApi.mock.calls.at(-1)
    expect(await openedRequest(page)).toBe(`https://api.microlink.io?${query}`)
  })

  test('chunks disable the table of contents and render each chunk', async () => {
    await toggle('chunk', true)
    expect(page.props(checkbox('toc')).checked).toBe(false)
    expect(page.props(checkbox('toc')).disabled).toBe(true)
    expect(lastQuery()).toEqual({
      'markdown.chunk': 'true',
      meta: 'false',
      url: SAVED_EXAMPLE.url
    })

    await settle(() =>
      requests[0].succeed({
        markdown: [
          { text: 'first', tokens: 3, headings: [] },
          { text: 'second', tokens: 4, headings: [] }
        ]
      })
    )
    expect(pane().trimEnd()).toBe(
      '<!-- chunk 1 of 2 · 3 tokens -->\n\nfirst\n\n' +
        '<!-- chunk 2 of 2 · 4 tokens -->\n\nsecond'
    )

    await toggle('chunk', false)
    expect(page.props(checkbox('toc')).checked).toBe(true)
    expect(page.props(checkbox('toc')).disabled).toBe(false)
  })

  test('an option set while a blurred draft waits reaches that draft', async () => {
    await page.focus(input())
    await page.type(input(), OTHER_URL)
    await page.blur(input())
    await toggle('links', false)
    await page.wait(BLUR_MS)
    expect(lastQuery()).toMatchObject({
      'markdown.links': 'false',
      url: OTHER_URL
    })
  })

  test('checking it again goes back to plain markdown', async () => {
    await toggle('toc', false)
    await toggle('toc', true)
    expect(lastQuery()).toEqual({
      markdown: '',
      meta: 'false',
      url: SAVED_EXAMPLE.url
    })
  })
})
