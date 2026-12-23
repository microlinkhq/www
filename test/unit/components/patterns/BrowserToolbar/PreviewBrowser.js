import React, { act, useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { AGENT_TASK } from '../../../../../src/helpers/agent-prompt'
import { PreviewBrowser } from '../../../../../src/components/patterns/BrowserToolbar/PreviewBrowser'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import {
  browserTab,
  openedRequest,
  selectedBrowserTab
} from '../../../../utils/browser-tabs'
import { stripForDisplay } from '../../../../../src/helpers/browser-address'

const SAVED = { url: 'https://saved.example/', title: 'Saved title' }
const BLUR_MS = 200
const PRODUCT_TASK = { 'link-preview': 'preview', embed: 'embed' }

let deepLinkQuery = {}
let page

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [deepLinkQuery, () => {}]
}))
vi.mock('helpers/gtag', () => ({
  trackEvent: (...args) => globalThis.__trackEvent?.(...args)
}))

const mount = async (props = {}) => {
  const onSubmit = vi.fn()
  const events = []
  vi.stubGlobal('__trackEvent', (...args) => events.push(args))
  page = await mountInFakeDom(
    <PreviewBrowser
      data={SAVED}
      savedUrl={SAVED.url}
      isSaved
      isLoading={false}
      onSubmit={onSubmit}
      product='link-preview'
      {...props}
    >
      <div>preview</div>
    </PreviewBrowser>,
    { window: { matchMedia: () => ({ matches: false }) } }
  )
  return { onSubmit, events }
}

const input = () => page.byLabel('Browser address bar')
const detailsPanel = () =>
  page.all(node => node.attributes.id?.endsWith('-details'))[0]

afterEach(async () => {
  await page.unmount()
  deepLinkQuery = {}
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('PreviewBrowser', () => {
  test('the Prompt tab names the task for every preview page product', async () => {
    const products = Object.keys(PRODUCT_TASK)
    for (let index = 0; index < products.length; index++) {
      if (index > 0) await page.unmount()
      const product = products[index]
      await mount({ product })
      await page.click(browserTab(page, 'Prompt'))
      const html = page
        .all(node => node.nodeName === 'CODE')
        .map(node => page.props(node).dangerouslySetInnerHTML?.__html || '')
        .join('\n')
      expect(page.byLabel('Copy prompt')).toBeDefined()
      expect(html).toContain(
        `${AGENT_TASK[PRODUCT_TASK[product]]} ${SAVED.url}`
      )
      expect(html).not.toContain('undefined')
    }
  })

  test('starts on the saved URL with no request', async () => {
    const { onSubmit } = await mount()
    expect(input().value).toBe(stripForDisplay(SAVED.url))
    expect(await openedRequest(page)).toBe(
      `https://api.microlink.io?url=${encodeURIComponent(SAVED.url)}`
    )
    expect(page.text()).toContain('Saved example')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('Enter submits through the page fetch and tracks it once', async () => {
    vi.useFakeTimers()
    const { onSubmit, events } = await mount()
    await page.focus(input())
    await page.type(input(), 'example.com/a?b=1')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(onSubmit.mock.calls).toEqual([
      [
        'https://example.com/a?b=1',
        {
          queryUrl: 'https://example.com/a?b=1',
          syncQuery: false,
          skipCache: false
        }
      ]
    ])
    expect(events).toEqual([['demo submit', { product: 'link-preview' }]])
  })

  test('the Headers tab on a cached result skips the cache to get headers', async () => {
    const { onSubmit, events } = await mount()
    await page.click(browserTab(page, 'Headers'))
    expect(onSubmit.mock.calls).toEqual([
      [SAVED.url, { queryUrl: SAVED.url, syncQuery: false, skipCache: true }]
    ])
    expect(events).toEqual([])
    expect(page.text()).not.toContain('HIT')
  })

  test('a deep link moves the address bar to its URL without a second request', async () => {
    deepLinkQuery = { url: 'github.com' }
    const { onSubmit } = await mount()
    expect(input().value).toBe('github.com')
    expect(await openedRequest(page)).toContain(
      `url=${encodeURIComponent('https://github.com')}`
    )
    expect(page.byLabel('Go back').attributes.disabled).toBeDefined()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  const typeDraft = async value => {
    await page.focus(input())
    await page.type(input(), value)
  }
  const submitted = onSubmit => onSubmit.mock.calls.map(([url]) => url)

  test('leaving the field with a new URL submits it', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.blur(input())
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['https://example.com'])
  })

  const requestOf = (url, skipCache) => [
    url,
    { queryUrl: url, syncQuery: false, skipCache }
  ]
  const reload = () => page.click(page.byLabel('Reload'))

  test('Reload submits the draft of a focused field', async () => {
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await reload()
    expect(onSubmit.mock.calls).toEqual([
      requestOf('https://example.com', false)
    ])
  })

  test('Reload without a draft asks for the current URL again', async () => {
    const { onSubmit } = await mount()
    await reload()
    expect(onSubmit.mock.calls).toEqual([requestOf(SAVED.url, false)])
  })

  test('Reload on a detail tab skips the cache to refresh its details', async () => {
    const { onSubmit } = await mount({
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    await page.click(browserTab(page, 'Headers'))
    await reload()
    expect(onSubmit.mock.calls).toEqual([requestOf(SAVED.url, true)])
  })

  test('Escape drops the draft and keeps the URL that ran', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Escape')
    await page.wait(BLUR_MS)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input().value).toBe(stripForDisplay(SAVED.url))
  })

  test.each(['foo', 'not a url', 'https://'])(
    'Enter on %j is not a URL, so nothing runs and the draft is dropped',
    async value => {
      vi.useFakeTimers()
      const { onSubmit } = await mount()
      await typeDraft(value)
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      expect(onSubmit).not.toHaveBeenCalled()
      expect(input().value).toBe(stripForDisplay(SAVED.url))
      expect(page.byLabel('Go back').attributes.disabled).toBeDefined()
    }
  )

  test('back and forward load the URL they show', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.click(page.byLabel('Go back'))
    expect(input().value).toBe(stripForDisplay(SAVED.url))
    await page.click(page.byLabel('Go forward'))
    expect(input().value).toBe('example.com')
    expect(submitted(onSubmit)).toEqual([
      'https://example.com',
      SAVED.url,
      'https://example.com'
    ])
  })

  test('arrow keys move through the history and Enter picks the entry', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.focus(input())
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['https://example.com', SAVED.url])
  })

  test('a paste after an arrow key submits what was pasted', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await page.focus(input())
    await page.type(input(), '')
    await page.press(input(), 'ArrowDown')
    await page.paste(input(), 'https://pasted.example/new')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['https://pasted.example/new'])
  })

  test('Enter that confirms an IME candidate does not submit', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await page.focus(input())
    await page.type(input(), 'example.com')
    await page.press(input(), 'ArrowDown', {
      nativeEvent: { isComposing: true }
    })
    await page.press(input(), 'Enter', { nativeEvent: { isComposing: true } })
    await page.wait(BLUR_MS)
    expect(onSubmit).not.toHaveBeenCalled()
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['https://example.com'])
  })

  test('an http address keeps its scheme in the field and the request', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('http://plain.example/')
    expect(input().value).toBe('http://plain.example/')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['http://plain.example/'])
  })

  test('the Headers tab with a pending draft runs it and skips the cache', async () => {
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.click(browserTab(page, 'Headers'))
    expect(onSubmit.mock.calls).toEqual([
      [
        'https://example.com',
        { queryUrl: 'https://example.com', syncQuery: false, skipCache: true }
      ]
    ])
  })

  test('ArrowUp from the field wraps to the last history entry', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await typeDraft('example.org')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.focus(input())
    await page.press(input(), 'ArrowUp')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual([
      'https://example.com',
      'https://example.org',
      SAVED.url
    ])
  })

  test('ArrowUp from a picked entry moves to the one above it', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await typeDraft('example.org')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.focus(input())
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'ArrowUp')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit).at(-1)).toBe('https://example.org')
  })

  test('focusing the field again forgets the entry the arrows picked', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.focus(input())
    await page.press(input(), 'ArrowDown')
    await page.press(input(), 'ArrowDown')
    await page.blur(input())
    await page.wait(BLUR_MS)
    await page.focus(input())
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual([
      'https://example.com',
      'https://example.com'
    ])
  })

  test('typing after an arrow key submits what was typed', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await page.focus(input())
    await page.press(input(), 'ArrowDown')
    await page.type(input(), 'example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(submitted(onSubmit)).toEqual(['https://example.com'])
  })

  test('the Headers tab with a draft that is not a URL loads the URL that ran', async () => {
    const { onSubmit } = await mount()
    await typeDraft('foo')
    await page.click(browserTab(page, 'Headers'))
    expect(submitted(onSubmit)).toEqual([SAVED.url])
  })

  test('the response details stay hidden until the Code tab is opened', async () => {
    await mount({
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    const overlay = () => page.text().includes('HIT')
    expect(overlay()).toBe(false)
    await page.click(browserTab(page, 'Headers'))
    expect(overlay()).toBe(true)
  })

  test('the Headers tab while the next URL loads hides the last details and asks the API', async () => {
    const { onSubmit } = await mount({
      isLoading: true,
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    await page.click(browserTab(page, 'Headers'))
    expect(page.text()).not.toContain('HIT')
    expect(onSubmit.mock.calls).toEqual([
      [SAVED.url, { queryUrl: SAVED.url, syncQuery: false, skipCache: true }]
    ])
  })

  test('the browser tab is open first and the details panel is hidden', async () => {
    await mount({
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    expect(selectedBrowserTab(page)).toBe('Rendered')
    expect(detailsPanel().attributes).toHaveProperty('hidden')
    expect(page.text()).not.toContain('HIT')
  })

  test('moving between detail tabs asks the API once', async () => {
    const { onSubmit } = await mount()
    await page.click(browserTab(page, 'Code'))
    await page.click(browserTab(page, 'JSON'))
    await page.click(browserTab(page, 'Headers'))
    expect(selectedBrowserTab(page)).toBe('Headers')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  test('a new URL keeps the open tab and asks for its details', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await page.click(browserTab(page, 'Headers'))
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    expect(selectedBrowserTab(page)).toBe('Headers')
    expect(onSubmit.mock.calls.at(-1)).toEqual([
      'https://example.com',
      { queryUrl: 'https://example.com', syncQuery: false, skipCache: true }
    ])
  })

  test('back from the Headers tab asks for the details of that URL', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.click(browserTab(page, 'Headers'))
    await page.click(page.byLabel('Go back'))
    expect(onSubmit.mock.calls.at(-1)).toEqual([
      SAVED.url,
      { queryUrl: SAVED.url, syncQuery: false, skipCache: true }
    ])
  })

  test('a tab keeps the address bar focused while the mouse is down', async () => {
    let prevented = false
    await mount()
    await page.focus(input())
    page.props(browserTab(page, 'Code')).onMouseDown({
      preventDefault: () => {
        prevented = true
      }
    })
    expect(prevented).toBe(true)
  })

  test('a tab takes focus when the address bar is not focused', async () => {
    let prevented = false
    await mount()
    page.props(browserTab(page, 'Code')).onMouseDown({
      preventDefault: () => {
        prevented = true
      }
    })
    expect(prevented).toBe(false)
  })

  test('the globe opens the request that ran, not the draft', async () => {
    await mount()
    await typeDraft('example.com/draft')
    const open = vi.fn()
    window.open = open
    await act(async () =>
      page.props(page.byLabel('Open API request in a new tab')).onClick()
    )
    expect(open).toHaveBeenCalledWith(
      `https://api.microlink.io?url=${encodeURIComponent(SAVED.url)}`,
      '_blank',
      'noopener,noreferrer'
    )
  })

  test('the copy button follows the open tab', async () => {
    await mount()
    expect(page.byLabel('Copy API URL')).toBeDefined()
    await page.click(browserTab(page, 'Code'))
    expect(page.byLabel('Copy code')).toBeDefined()
  })

  test('the Code tab shows the snippet without asking the API', async () => {
    const { onSubmit } = await mount()
    await page.click(browserTab(page, 'Code'))
    expect(selectedBrowserTab(page)).toBe('Code')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('a detail tab while a request without the cache runs asks nothing more', async () => {
    const onSubmit = vi.fn()
    const LoadingPage = () => {
      const [isLoading, setIsLoading] = useState(false)
      return (
        <PreviewBrowser
          data={SAVED}
          savedUrl={SAVED.url}
          isSaved
          isLoading={isLoading}
          onSubmit={(...args) => {
            onSubmit(...args)
            setIsLoading(true)
          }}
          product='link-preview'
        >
          <div>preview</div>
        </PreviewBrowser>
      )
    }
    page = await mountInFakeDom(<LoadingPage />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    await page.click(browserTab(page, 'Headers'))
    await page.click(browserTab(page, 'Rendered'))
    await page.click(browserTab(page, 'JSON'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(page.text()).toContain('Loading the response…')
  })

  test('a failed request does not show the last body for the new URL', async () => {
    const outcome = {}
    const RequestPage = () => {
      const [isLoading, setIsLoading] = useState(false)
      const [data, setData] = useState(SAVED)
      outcome.fail = () => setIsLoading(false)
      outcome.succeed = next => {
        setData(next)
        setIsLoading(false)
      }
      return (
        <PreviewBrowser
          data={data}
          savedUrl={SAVED.url}
          isSaved={data === SAVED}
          isLoading={isLoading}
          onSubmit={() => setIsLoading(true)}
          product='link-preview'
        >
          <div>preview</div>
        </PreviewBrowser>
      )
    }
    page = await mountInFakeDom(<RequestPage />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    await page.click(browserTab(page, 'JSON'))
    expect(page.text()).not.toContain('No response to show yet.')

    await typeDraft('example.com/broken')
    await page.press(input(), 'Enter')
    await act(async () => outcome.fail())
    expect(page.text()).toContain('No response to show yet.')

    await typeDraft('example.com/works')
    await page.press(input(), 'Enter')
    await act(async () => outcome.succeed({ url: 'https://example.com/works' }))
    expect(page.text()).not.toContain('No response to show yet.')
  })

  test('a failed refresh of the same URL hides its last body', async () => {
    const outcome = {}
    const RequestPage = () => {
      const [isLoading, setIsLoading] = useState(false)
      const [hasFailed, setHasFailed] = useState(false)
      outcome.fail = () => {
        setHasFailed(true)
        setIsLoading(false)
      }
      return (
        <PreviewBrowser
          data={SAVED}
          savedUrl={SAVED.url}
          isSaved
          isLoading={isLoading}
          hasFailed={hasFailed}
          onSubmit={() => {
            setHasFailed(false)
            setIsLoading(true)
          }}
          product='link-preview'
        >
          <div>preview</div>
        </PreviewBrowser>
      )
    }
    page = await mountInFakeDom(<RequestPage />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    await page.click(browserTab(page, 'JSON'))
    expect(page.text()).not.toContain('No response to show yet.')
    await page.focus(input())
    await page.press(input(), 'Enter')
    await act(async () => outcome.fail())
    expect(page.text()).toContain('No response to show yet.')
  })

  test('a URL followed during the blur delay is not replaced by the draft', async () => {
    vi.useFakeTimers()
    const onSubmit = vi.fn()
    const rerender = {}
    const FollowPage = () => {
      const [, setTick] = useState(0)
      rerender.now = () => setTick(value => value + 1)
      return (
        <PreviewBrowser
          data={SAVED}
          savedUrl={SAVED.url}
          isSaved
          isLoading={false}
          onSubmit={onSubmit}
          product='link-preview'
        >
          <div>preview</div>
        </PreviewBrowser>
      )
    }
    page = await mountInFakeDom(<FollowPage />, {
      window: { matchMedia: () => ({ matches: false }) }
    })
    await typeDraft('example.com/draft')
    await act(async () => input().blur())
    deepLinkQuery = { url: 'github.com' }
    await act(async () => rerender.now())
    await page.wait(BLUR_MS)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input().value).toBe('github.com')
    expect(page.all(node => node.attributes.role === 'listbox')).toHaveLength(0)
  })

  test('the globe and copy buttons keep a typed draft in the address bar', async () => {
    await mount()
    await page.focus(input())
    const prevented = ['Open API request in a new tab', 'Copy API URL'].map(
      label => {
        let wasPrevented = false
        page.props(page.byLabel(label)).onMouseDown({
          preventDefault: () => {
            wasPrevented = true
          }
        })
        return wasPrevented
      }
    )
    expect(prevented).toEqual([true, true])
  })

  test('arrow keys move between the tabs', async () => {
    await mount()
    const tablist = page.all(node => node.attributes.role === 'tablist')[0]
    await page.press(tablist, 'ArrowRight', {
      currentTarget: { querySelectorAll: () => [] }
    })
    expect(selectedBrowserTab(page)).toBe('JSON')
    await page.press(tablist, 'End', {
      currentTarget: { querySelectorAll: () => [] }
    })
    expect(selectedBrowserTab(page)).toBe('Prompt')
  })

  test('every tab points at a panel in the page, the Browser tab at the preview', async () => {
    await mount()
    const tabs = page.all(node => node.attributes.role === 'tab')
    const ids = tabs.map(node => node.attributes['aria-controls'])
    ids.forEach(id =>
      expect(page.all(node => node.attributes.id === id)).toHaveLength(1)
    )
    const [view] = page.all(node => node.attributes.id === ids[0])
    expect(view.attributes.role).toBe('tabpanel')
    expect(view.attributes['aria-labelledby']).toBe(tabs[0].attributes.id)
    expect(view.textContent).toContain('preview')
    expect(detailsPanel().attributes).toHaveProperty('hidden')

    await page.click(browserTab(page, 'Code'))
    expect(view.attributes.role).toBeUndefined()
    expect(view.attributes.id).toBe(ids[0])
  })

  test('Copy keeps the address bar showing the full URL while it stays focused', async () => {
    deepLinkQuery = { url: 'https://example.com/?q=one' }
    await mount()
    await page.focus(input())
    expect(input().value).toBe('example.com/?q=one')
    const ancestors = node =>
      node ? [node, ...ancestors(node.parentNode)] : []
    const frame = ancestors(input()).find(node => page.props(node).onClick)
    await act(async () =>
      page.props(frame).onClick({ target: page.byLabel('Copy API URL') })
    )
    expect(input().value).toBe('example.com/?q=one')
  })

  test('the Headers tab shows the headers of the response', async () => {
    await mount({
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    await page.click(browserTab(page, 'Headers'))
    expect(page.text()).toContain('x-cache-status')
    expect(page.text()).toContain('HIT')
  })

  test('a click in the window closes the history, a click in it keeps it', async () => {
    await mount()
    const listbox = () => page.all(node => node.attributes.role === 'listbox')
    const ancestors = node =>
      node ? [node, ...ancestors(node.parentNode)] : []
    const frame = ancestors(input()).find(node => page.props(node).onClick)
    const clickOn = target =>
      act(async () => page.props(frame).onClick({ target }))

    await page.focus(input())
    expect(listbox()).toHaveLength(1)
    await clickOn(input())
    expect(listbox()).toHaveLength(1)
    await clickOn(listbox()[0])
    expect(listbox()).toHaveLength(1)
    await act(async () => input().blur())
    await clickOn(frame)
    expect(listbox()).toHaveLength(0)
  })

  test('a deep link with several URLs leaves the saved URL in place', async () => {
    deepLinkQuery = { url: ['github.com', 'vercel.com'] }
    await mount()
    expect(input().value).toBe(stripForDisplay(SAVED.url))
  })

  test('a deep link that is not a URL leaves the saved URL in place', async () => {
    deepLinkQuery = { url: 'foo' }
    await mount()
    expect(input().value).toBe(stripForDisplay(SAVED.url))
  })
})
