import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/sitemap/hero'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))
vi.mock('helpers/get-sitemap-urls', () => ({
  fetchSitemapUrls: url => globalThis.__fetchSitemapUrls(url)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('components/pages/sitemap/results', () => ({
  Results: ({ urls }) => `Listed ${urls.join(' ')}`
}))

const FOUND = ['https://example.com/a']
const OTHER = ['https://example.org/b']
const EMPTY_INPUT = 'Enter a URL to inspect.'
const INVALID_INPUT = 'Enter a valid URL format.'
const FETCH_FAILED = "We couldn't read this site's sitemap."

describe('sitemap hero', () => {
  let page
  let requests
  let popstate
  let location

  const mount = async () => {
    page = await mountInFakeDom(createElement(Hero), {
      window: {
        location,
        getComputedStyle: () => ({ 'font-size': '16px' }),
        addEventListener: (type, listener) => {
          if (type === 'popstate') popstate = listener
        }
      }
    })
  }
  const field = () => page.all(node => node.attributes.id === 'sitemap-url')[0]
  const value = () => page.props(field()).value
  const isLoading = () =>
    page.props(page.all(node => node.nodeName === 'BUTTON')[0]).disabled ===
    true
  const submitForm = () =>
    page.run(() =>
      page
        .props(page.all(node => node.nodeName === 'FORM')[0])
        .onSubmit({ preventDefault () {} })
    )
  const submit = async text => {
    await page.type(field(), text)
    await submitForm()
  }
  const blur = text =>
    page.run(() => page.props(field()).onBlur({ target: { value: text } }))
  const pressEscape = async () => {
    const target = { blur: vi.fn() }
    await page.run(() =>
      page.props(field()).onKeyDown({ key: 'Escape', target })
    )
    return target
  }
  const goBackTo = search => {
    location.search = search
    return page.run(() => popstate())
  }
  const settle = (index, how, result) =>
    page.run(() => requests[index][how](result))
  const requested = () => requests.map(({ url }) => url)

  beforeEach(() => {
    requests = []
    location = { search: '' }
    globalThis.__query = {
      value: {},
      set: vi.fn((next, { replace = false } = {}) => {
        const { value } = globalThis.__query
        globalThis.__query.value = replace ? next : { ...value, ...next }
      })
    }
    vi.stubGlobal(
      '__fetchSitemapUrls',
      url =>
        new Promise((resolve, reject) =>
          requests.push({ url, resolve, reject })
        )
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    delete globalThis.__query
  })

  test('?state= shows its error on top of the results', async () => {
    globalThis.__query.value = { state: 'ETIMEOUT' }
    await mount()
    expect(page.text()).toContain('Request timed out')
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    expect(page.text()).toContain('Request timed out')
    expect(page.text()).toContain(`Listed ${FOUND[0]}`)
  })

  test('starts empty without a url in the query', async () => {
    await mount()
    expect(value()).toBe('')
    expect(requests).toHaveLength(0)
    expect(page.text()).not.toContain(EMPTY_INPUT)
  })

  test.each([
    ['   ', EMPTY_INPUT],
    ['not a url', INVALID_INPUT]
  ])('refuses %j until it is edited', async (text, message) => {
    await mount()
    await submit(text)
    expect(page.text()).toContain(message)
    expect(requests).toHaveLength(0)
    await page.type(field(), 'n')
    expect(page.text()).not.toContain(message)
  })

  test('lists the URLs and records the site in the query', async () => {
    await mount()
    await submit('  example.com ')
    expect(requested()).toEqual(['https://example.com'])
    expect(globalThis.__query.set.mock.calls).toEqual([
      [{ url: 'example.com' }]
    ])
    expect(value()).toBe('example.com')
    expect(isLoading()).toBe(true)

    await settle(0, 'resolve', FOUND)
    expect(page.text()).toContain('Listed https://example.com/a')
    expect(isLoading()).toBe(false)
  })

  test('does not fetch again for the site already shown', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await submit(' example.com')
    expect(requests).toHaveLength(1)
  })

  test('fetches the shown site again while an error is on screen', async () => {
    globalThis.__query.value = { state: 'ETIMEOUT' }
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await submit('example.com')
    expect(requests).toHaveLength(2)
  })

  test('shows a failure and tries again', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'reject', {})
    expect(page.text()).toContain(FETCH_FAILED)
    await page.click(
      page.all(
        node =>
          node.nodeName === 'BUTTON' && node.textContent.includes('Try again')
      )[0]
    )
    expect(requested()).toEqual(['https://example.com', 'https://example.com'])
  })

  test('trying again uses what is typed now', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'reject', {})
    await page.type(field(), 'example.org')
    await page.click(
      page.all(
        node =>
          node.nodeName === 'BUTTON' && node.textContent.includes('Try again')
      )[0]
    )
    expect(requested()).toEqual(['https://example.com', 'https://example.org'])
  })

  test('trying again with an emptied field asks for the submitted site', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'reject', {})
    await page.type(field(), '')
    await page.click(
      page.all(
        node =>
          node.nodeName === 'BUTTON' && node.textContent.includes('Try again')
      )[0]
    )
    expect(requested()).toEqual(['https://example.com', 'https://example.com'])
  })

  test('a superseded request never touches the newer one', async () => {
    await mount()
    await submit('example.com')
    await submit('example.org')
    await settle(0, 'resolve', FOUND)
    expect(page.text()).not.toContain('Listed')
    expect(isLoading()).toBe(true)
    await settle(1, 'resolve', OTHER)
    expect(page.text()).toContain('Listed https://example.org/b')
  })

  test('loads the url from the query without rewriting it', async () => {
    globalThis.__query.value = { url: 'example.com' }
    await mount()
    expect(value()).toBe('example.com')
    expect(requested()).toEqual(['https://example.com'])
    expect(globalThis.__query.set).not.toHaveBeenCalled()
  })

  test('an example always fetches its site', async () => {
    await mount()
    const example = page.all(
      node => node.nodeName === 'A' && node.textContent.includes('vercel.com')
    )[0]
    const pick = () =>
      page.run(() =>
        page.props(example).onClick({
          button: 0,
          preventDefault () {
            this.defaultPrevented = true
          }
        })
      )
    await pick()
    await settle(0, 'resolve', FOUND)
    await pick()
    expect(requested()).toEqual(['https://vercel.com', 'https://vercel.com'])
  })

  test('going back loads the url and syncs the query without navigating', async () => {
    await mount()
    await submit('example.com')
    globalThis.__query.set.mockClear()
    await goBackTo('?url=example.org')
    expect(value()).toBe('example.org')
    expect(requested()).toEqual(['https://example.com', 'https://example.org'])
    expect(globalThis.__query.set.mock.calls).toEqual([
      [{ url: 'example.org' }, { replace: true, navigate: false }]
    ])
    expect(globalThis.__query.value).toEqual({ url: 'example.org' })
  })

  test('following a link inside the page keeps the list', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await page.type(field(), 'example.or')
    await goBackTo('?url=example.com')
    expect(page.text()).toContain(`Listed ${FOUND[0]}`)
    expect(value()).toBe('example.or')
    expect(requests).toHaveLength(1)
  })

  test('following a link inside the empty page keeps what is typed', async () => {
    await mount()
    await page.type(field(), 'example.or')
    await goBackTo('')
    expect(value()).toBe('example.or')
  })

  test('returning from an invalid url to the shown site clears the error without a request', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await goBackTo('?url=nope')
    expect(page.text()).toContain(INVALID_INPUT)
    await goBackTo('?url=example.com')
    expect(page.text()).not.toContain(INVALID_INPUT)
    expect(value()).toBe('example.com')
    expect(requests).toHaveLength(1)
  })

  test('going back to the empty page clears it and drops a pending request', async () => {
    await mount()
    await submit('example.com')
    await goBackTo('')
    expect(globalThis.__query.value).toEqual({})
    expect(value()).toBe('')
    expect(isLoading()).toBe(false)
    await settle(0, 'resolve', FOUND)
    expect(page.text()).not.toContain('Listed')
  })

  test('going back to an invalid url keeps the list that was shown', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await goBackTo('?url=nope')
    expect(page.text()).toContain(INVALID_INPUT)
    expect(page.text()).toContain('Listed')
    expect(value()).toBe('nope')
  })

  test('blur after a submit is ignored once, then clears the error of the submitted site', async () => {
    await mount()
    await submit('example.com')
    await submit('nope')
    await blur('example.com')
    expect(page.text()).toContain(INVALID_INPUT)
    await blur('other')
    expect(page.text()).toContain(INVALID_INPUT)
    await blur(' example.com ')
    expect(page.text()).not.toContain(INVALID_INPUT)
  })

  test('escape restores the submitted site and clears the error', async () => {
    await mount()
    await submit('example.com')
    await submit('nope')
    await blur('nope')
    const target = await pressEscape()
    expect(value()).toBe('example.com')
    expect(target.blur).toHaveBeenCalledOnce()
    expect(page.text()).not.toContain(INVALID_INPUT)
  })
})
