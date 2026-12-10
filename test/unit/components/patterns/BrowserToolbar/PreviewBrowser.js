import React, { act } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { PreviewBrowser } from '../../../../../src/components/patterns/BrowserToolbar/PreviewBrowser'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const SAVED = { url: 'https://saved.example/', title: 'Saved title' }
const BLUR_MS = 200

let deepLinkQuery = {}
let page

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [deepLinkQuery, () => {}]
}))
vi.mock('components/patterns/NerdStats/NerdStats', async importOriginal => ({
  ...(await importOriginal()),
  default: () => 'Response details'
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
const footer = () =>
  page.all(node => node.attributes.class?.includes('browser-api-footer'))[0]
    .textContent

afterEach(async () => {
  await page.unmount()
  deepLinkQuery = {}
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('PreviewBrowser', () => {
  test('starts on the saved URL with no request', async () => {
    const { onSubmit } = await mount()
    expect(`https://${input().value}`).toBe(SAVED.url)
    expect(footer()).toContain(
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

  test('nerd stats on a cached result skip the cache to get headers', async () => {
    const { onSubmit, events } = await mount()
    await page.click(page.byLabel('Show nerd stats'))
    expect(onSubmit.mock.calls).toEqual([
      [SAVED.url, { queryUrl: SAVED.url, syncQuery: false, skipCache: true }]
    ])
    expect(events).toEqual([])
    expect(page.text()).not.toContain('Response details')
  })

  test('a deep link moves the address bar to its URL without a second request', async () => {
    deepLinkQuery = { url: 'github.com' }
    const { onSubmit } = await mount()
    expect(input().value).toBe('github.com')
    expect(footer()).toContain(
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

  test('Escape drops the draft and keeps the URL that ran', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Escape')
    await page.wait(BLUR_MS)
    expect(onSubmit).not.toHaveBeenCalled()
    expect(`https://${input().value}`).toBe(SAVED.url)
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
      expect(`https://${input().value}`).toBe(SAVED.url)
      expect(page.byLabel('Go back').attributes.disabled).toBeDefined()
    }
  )

  test('the footer shows the URL that ran, not the draft', async () => {
    await mount()
    await typeDraft('example.com/draft')
    expect(footer()).toContain(encodeURIComponent(SAVED.url))
    expect(footer()).not.toContain('draft')
  })

  test('back and forward load the URL they show', async () => {
    vi.useFakeTimers()
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.press(input(), 'Enter')
    await page.wait(BLUR_MS)
    await page.click(page.byLabel('Go back'))
    expect(`https://${input().value}`).toBe(SAVED.url)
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

  test('nerd stats with a pending draft run it and skip the cache', async () => {
    const { onSubmit } = await mount()
    await typeDraft('example.com')
    await page.click(page.byLabel('Show nerd stats'))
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

  test('nerd stats with a draft that is not a URL load the URL that ran', async () => {
    const { onSubmit } = await mount()
    await typeDraft('foo')
    await page.click(page.byLabel('Show nerd stats'))
    expect(submitted(onSubmit)).toEqual([SAVED.url])
  })

  test('the response details stay hidden until nerd stats are asked for', async () => {
    await mount({
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    const overlay = () => page.text().includes('Response details')
    expect(overlay()).toBe(false)
    await page.click(page.byLabel('Show nerd stats'))
    expect(overlay()).toBe(true)
  })

  test('nerd stats while the next URL loads hide the last details and ask the API', async () => {
    const { onSubmit } = await mount({
      isLoading: true,
      response: { headers: new Headers({ 'x-cache-status': 'HIT' }) }
    })
    await page.click(page.byLabel('Show nerd stats'))
    expect(page.text()).not.toContain('Response details')
    expect(onSubmit.mock.calls).toEqual([
      [SAVED.url, { queryUrl: SAVED.url, syncQuery: false, skipCache: true }]
    ])
  })

  test('a click in the window closes the history, a click on the footer keeps it', async () => {
    await mount()
    const listbox = () => page.all(node => node.attributes.role === 'listbox')
    const ancestors = node =>
      node ? [node, ...ancestors(node.parentNode)] : []
    const frame = ancestors(input()).find(node => page.props(node).onClick)
    const footerNode = page.all(node =>
      node.attributes.class?.includes('browser-api-footer')
    )[0]
    const clickOn = target =>
      act(async () => page.props(frame).onClick({ target }))

    await page.focus(input())
    expect(listbox()).toHaveLength(1)
    await clickOn(footerNode)
    expect(listbox()).toHaveLength(1)
    await clickOn(input())
    expect(listbox()).toHaveLength(1)
    await clickOn(listbox()[0])
    expect(listbox()).toHaveLength(1)
    await clickOn(frame)
    expect(listbox()).toHaveLength(0)
  })

  test('a deep link with several URLs leaves the saved URL in place', async () => {
    deepLinkQuery = { url: ['github.com', 'vercel.com'] }
    await mount()
    expect(`https://${input().value}`).toBe(SAVED.url)
  })

  test('a deep link that is not a URL leaves the saved URL in place', async () => {
    deepLinkQuery = { url: 'foo' }
    await mount()
    expect(`https://${input().value}`).toBe(SAVED.url)
  })
})
