import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/sitemap/hero'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [globalThis.__query.value, globalThis.__query.set]
}))
vi.mock('helpers/sitemap', async importOriginal => ({
  ...(await importOriginal()),
  fetchSitemap: (url, options) => globalThis.__fetchSitemap(url, options)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/save-blob', () => ({
  saveBlob: (blob, name) => globalThis.__saved.push({ blob, name })
}))

const answerOf = (urls, answer) => ({
  total: urls.length,
  pages: urls.map(url => ({ url, lastmod: '2026-12-01' })),
  cursor: null,
  errors: [],
  ...answer
})

const FOUND_URL = 'https://example.com/a'
const FOUND = answerOf([FOUND_URL])
const OTHER_URL = 'https://example.org/b'
const OTHER = answerOf([OTHER_URL])
const NO_FILTERS = { include: '', subdomains: false }
const EMPTY_INPUT = 'Enter a URL to inspect.'
const INVALID_INPUT = 'Enter a valid URL format.'
const FETCH_FAILED = "We couldn't list the pages of this site."
const LATE = {
  url: 'https://example.com/slow.xml',
  code: 'ETIMEOUT',
  message: 'The sitemap was not read in time'
}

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
  const buttonNamed = text =>
    page.all(
      node => node.nodeName === 'BUTTON' && node.textContent.includes(text)
    )[0]
  const pathField = () =>
    page.all(node => node.attributes.id === 'sitemap-include')[0]
  const tickSubdomains = checked =>
    page.run(() =>
      page
        .props(page.all(node => node.attributes.name === 'subdomains')[0])
        .onChange({ target: { checked } })
    )
  const settle = (index, how, result) =>
    page.run(() => requests[index][how](result))
  const list = async answer => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', answer)
  }
  const press = name =>
    page.run(() => {
      page.props(buttonNamed(name)).onClick()
    })
  const status = () =>
    page.all(node => node.attributes.role === 'status')[0].textContent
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
    globalThis.__saved = []
    vi.stubGlobal(
      '__fetchSitemap',
      (url, options) =>
        new Promise((resolve, reject) =>
          requests.push({ url, options, resolve, reject })
        )
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    delete globalThis.__query
    delete globalThis.__saved
  })

  test('?state= shows its error on top of the results', async () => {
    globalThis.__query.value = { state: 'ETIMEOUT' }
    await mount()
    expect(page.text()).toContain('Request timed out')
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    expect(page.text()).toContain('Request timed out')
    expect(page.text()).toContain(FOUND_URL)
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
    expect(globalThis.__query.value).toEqual({ url: 'example.com' })
    expect(value()).toBe('example.com')
    expect(isLoading()).toBe(true)

    await settle(0, 'resolve', FOUND)
    expect(page.text()).toContain(FOUND_URL)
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
    expect(page.text()).not.toContain(FOUND_URL)
    expect(isLoading()).toBe(true)
    await settle(1, 'resolve', OTHER)
    expect(page.text()).toContain(OTHER_URL)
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
    expect(page.text()).toContain(FOUND_URL)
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
    expect(page.text()).not.toContain(FOUND_URL)
  })

  test('going back to an invalid url keeps the list that was shown', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', FOUND)
    await goBackTo('?url=nope')
    expect(page.text()).toContain(INVALID_INPUT)
    expect(page.text()).toContain(FOUND_URL)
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

  describe('filters', () => {
    test('are sent with the site and kept in the query', async () => {
      await mount()
      await page.type(pathField(), 'blog/*')
      await tickSubdomains(true)
      await submit('example.com/about')
      expect(requests[0]).toMatchObject({
        url: 'https://example.com',
        options: { include: '/blog/*', subdomains: true }
      })
      expect(globalThis.__query.value).toEqual({
        url: 'example.com/about',
        include: 'blog/*',
        subdomains: 'true'
      })
    })

    test('changing one asks again for the same site, and clearing it leaves the query', async () => {
      await mount()
      await page.type(pathField(), '/blog/*')
      await submit('example.com')
      await settle(0, 'resolve', FOUND)
      await submitForm()
      expect(requests).toHaveLength(1)

      await page.type(pathField(), '')
      await submitForm()
      expect(requests[1].options).toEqual(NO_FILTERS)
      expect(globalThis.__query.value).toEqual({ url: 'example.com' })
    })

    test('come from the query, and going back restores them', async () => {
      globalThis.__query.value = {
        url: 'example.com',
        include: '/docs/*',
        subdomains: 'true'
      }
      await mount()
      expect(page.props(pathField()).value).toBe('/docs/*')
      expect(requests[0].options).toEqual({
        include: '/docs/*',
        subdomains: true
      })
      await goBackTo('?url=example.com')
      expect(page.props(pathField()).value).toBe('')
      expect(requests[1].options).toEqual(NO_FILTERS)
    })

    test('say when no page matches', async () => {
      await mount()
      await page.type(pathField(), '/nope')
      await submit('example.com')
      await settle(0, 'resolve', answerOf([]))
      expect(page.text()).toContain('No page matches /nope.')
    })
  })

  test('another page of the same site is the same list', async () => {
    await mount()
    await submit('example.com/a')
    await settle(0, 'resolve', FOUND)
    await submit('example.com/b')
    expect(requests).toHaveLength(1)
    expect(page.text()).toContain('On example.com, with the last change date.')
  })

  describe('an answer', () => {
    test('shows how many pages there are and when each one changed', async () => {
      await mount()
      await submit('example.com')
      await settle(0, 'resolve', answerOf([FOUND_URL, 'https://example.com/b']))
      expect(page.text()).toContain('2 pages')
      expect(page.text()).toContain('Dec 1, 2026')
      expect(buttonNamed('Load more')).toBeUndefined()
      expect(page.text()).not.toContain('while reading the sitemaps')
    })

    test('shows the sitemaps that could not be read, with the reason', async () => {
      const error = {
        url: 'https://example.com/old.xml',
        code: 'ESTATUS',
        message: 'The sitemap answered 404'
      }
      await mount()
      await submit('example.com')
      await settle(0, 'resolve', answerOf([FOUND_URL], { errors: [error] }))
      expect(page.text()).toContain('1 problem while reading the sitemaps')
      expect(page.text()).toContain(error.url)
      expect(page.text()).toContain(error.message)
    })
  })

  describe('an answer with a cursor', () => {
    const NEXT_URL = 'https://example.com/b'
    const FIRST = answerOf([FOUND_URL], { total: 2, cursor: 'next' })
    const LAST = answerOf([NEXT_URL], { total: 2 })

    const listFirst = async () => {
      await mount()
      await page.type(pathField(), '/*')
      await submit('example.com')
      await settle(0, 'resolve', FIRST)
    }
    const clickWithoutWaiting = button =>
      page.run(() => {
        page.props(button).onClick()
      })
    const loadMore = () => clickWithoutWaiting(buttonNamed('Load more'))

    test('loads the next pages below the first ones', async () => {
      await listFirst()
      expect(page.text()).toContain('1 of 2 pages')
      await loadMore()
      expect(requests[1]).toMatchObject({
        url: 'https://example.com',
        options: { include: '/*', subdomains: false, cursor: 'next' }
      })
      expect(page.text()).toContain(FOUND_URL)

      await settle(1, 'resolve', LAST)
      expect(page.text()).toContain('2 pages')
      expect(page.text()).toContain(FOUND_URL)
      expect(page.text()).toContain(NEXT_URL)
      expect(buttonNamed('Load more')).toBeUndefined()
    })

    test('keeps the filters it was asked with when the fields change', async () => {
      await listFirst()
      await page.type(pathField(), '/other/*')
      await loadMore()
      expect(requests[1].options.include).toBe('/*')
    })

    test('keeps the pages when loading more fails, and tries again', async () => {
      await listFirst()
      await loadMore()
      await settle(1, 'reject', { code: 'ETIMEOUT' })
      expect(page.text()).toContain('Request timed out')
      expect(page.text()).toContain(FOUND_URL)

      await clickWithoutWaiting(buttonNamed('Try again'))
      await settle(2, 'resolve', LAST)
      expect(page.text()).not.toContain('Request timed out')
      expect(page.text()).toContain('2 pages')
    })

    test('pages that arrive after another site was asked for are dropped', async () => {
      await listFirst()
      await loadMore()
      await submit('example.org')
      await settle(2, 'resolve', OTHER)
      await settle(1, 'resolve', LAST)
      expect(page.text()).toContain(OTHER_URL)
      expect(page.text()).not.toContain(NEXT_URL)
    })

    test('a late answer does not touch the pages another site is loading', async () => {
      const second = answerOf([OTHER_URL], { total: 2, cursor: 'other' })
      await listFirst()
      await loadMore()
      await submit('example.org')
      await settle(2, 'resolve', second)
      await loadMore()
      await settle(3, 'resolve', answerOf(['https://example.org/c']))
      await settle(1, 'resolve', LAST)
      expect(page.text()).toContain(OTHER_URL)
      expect(page.text()).toContain('https://example.org/c')
      expect(page.text()).not.toContain(NEXT_URL)
    })

    test('a second click while loading sends nothing', async () => {
      await listFirst()
      const button = buttonNamed('Load more')
      await clickWithoutWaiting(button)
      await clickWithoutWaiting(button)
      expect(requests).toHaveLength(2)
    })

    test('says that copy and download cover only the loaded pages', async () => {
      await listFirst()
      expect(buttonNamed('Copy loaded')).toBeDefined()
      expect(buttonNamed('Download loaded')).toBeDefined()
      await loadMore()
      await settle(1, 'resolve', LAST)
      expect(buttonNamed('Copy all')).toBeDefined()
    })

    test('moves focus to the count when the button goes away', async () => {
      await listFirst()
      await page.focus(buttonNamed('Load more'))
      await loadMore()
      await settle(1, 'resolve', LAST)
      const [count] = page.all(node => node.attributes.tabindex === '-1')
      expect(count.textContent).toBe('2 pages')
      expect(count.focusRuns).toBe(1)
    })

    test('leaves the focus in the path field when the visitor moved there', async () => {
      await listFirst()
      await loadMore()
      await page.focus(pathField())
      await settle(1, 'resolve', LAST)
      const [count] = page.all(node => node.attributes.tabindex === '-1')
      expect(count.focusRuns).toBeFalsy()
      expect(pathField().focusRuns).toBe(1)
    })

    test('downloads every page loaded so far', async () => {
      await listFirst()
      await loadMore()
      await settle(1, 'resolve', LAST)
      await page.click(buttonNamed('Download'))
      const [{ blob, name }] = globalThis.__saved
      expect(name).toBe('sitemap-urls.txt')
      expect(await blob.text()).toBe(`${FOUND_URL}\n${NEXT_URL}`)
    })
  })

  describe('an answer that ran out of time', () => {
    const [A, B, C, D] = ['a', 'b', 'c', 'd'].map(
      name => `https://example.com/${name}`
    )
    const partial = (urls, answer) =>
      answerOf(urls, { errors: [LATE], ...answer })

    const sent = index => requests[index].options

    test('is read again before its cursor is followed', async () => {
      await list(partial([A, C], { total: 3, cursor: 'after-c' }))
      expect(buttonNamed('Load more')).toBeUndefined()
      expect(page.text()).toContain('uses one more request.')

      await press('Read again')
      expect(sent(1)).toEqual({
        ...NO_FILTERS,
        cursor: undefined,
        force: true
      })
      await settle(
        1,
        'resolve',
        answerOf([A, B], { total: 4, cursor: 'after-b' })
      )
      expect(page.text()).toContain('2 of 4 pages')
      expect(page.text()).toContain(B)
      expect(page.text()).not.toContain(C)
      expect(page.text()).not.toContain(LATE.message)

      await press('Load more')
      expect(sent(2)).toEqual({ ...NO_FILTERS, cursor: 'after-b' })
      await settle(2, 'resolve', answerOf([C, D], { total: 4 }))
      expect(page.text()).toContain('4 pages')
    })

    test('is read again with its own cursor in the middle of a list', async () => {
      await list(answerOf([A], { total: 3, cursor: 'after-a' }))
      await press('Load more')
      await settle(1, 'resolve', partial([C], { total: 2 }))
      await press('Read again')
      expect(sent(2)).toMatchObject({ cursor: 'after-a', force: true })
      await settle(2, 'resolve', answerOf([B, C], { total: 3 }))
      expect(page.text()).toContain('3 pages')
      expect(page.text().split(C)).toHaveLength(2)
      expect(buttonNamed('Read again')).toBeUndefined()
    })

    test('gives way to a whole one with a slightly lower total', async () => {
      await list(partial([A, C], { total: 4 }))
      await press('Read again')
      await settle(1, 'resolve', answerOf([A, B, D], { total: 3 }))
      expect(page.text()).toContain('3 pages')
      expect(page.text()).not.toContain(LATE.message)
      expect(buttonNamed('Copy all')).toBeDefined()
    })

    test('keeps the higher total when the site blocks both calls', async () => {
      await list(answerOf([A], { total: 300, cursor: 'after-a' }))
      await press('Load more')
      await settle(1, 'resolve', answerOf([B, C], { total: 10 }))
      await press('Read again')
      await settle(2, 'resolve', answerOf([D], { total: 8 }))
      expect(page.text()).toContain('3 of 300 pages')
      expect(page.text()).not.toContain(D)
    })

    test('goes on after one repeat, and still says what is missing', async () => {
      await list(partial([A, C], { total: 3, cursor: 'after-c' }))
      await press('Read again')
      await settle(1, 'resolve', partial([A], { total: 2, cursor: 'after-a' }))
      expect(page.text()).toContain('2 of 3 pages')
      expect(page.text()).toContain(LATE.message)
      await press('Load more')
      expect(sent(2)).toEqual({ ...NO_FILTERS, cursor: 'after-c' })
      await settle(2, 'resolve', answerOf([D], { total: 3 }))
      expect(page.text()).toContain(LATE.message)
      expect(buttonNamed('Read again')).toBeUndefined()
    })

    test('can be read again, or passed over, when the repeat fails', async () => {
      await list(partial([A], { cursor: 'after-a' }))
      await press('Read again')
      await settle(1, 'reject', { code: 'ETIMEOUT' })
      expect(page.text()).toContain(A)
      await press('Try again')
      expect(sent(2)).toMatchObject({ force: true })
      await settle(2, 'reject', { code: 'ETIMEOUT' })
      await press('Load more')
      expect(sent(3)).toEqual({ ...NO_FILTERS, cursor: 'after-a' })
    })

    test('keeps its pages when the repeat is blocked by the site', async () => {
      await list(partial([A, B], { total: 2 }))
      await press('Read again')
      const url = 'https://example.com/slow.xml'
      const message = 'The sitemap answered 429'
      await settle(
        1,
        'resolve',
        answerOf([], { errors: [{ url, code: 'ESTATUS', message }] })
      )
      expect(page.text()).toContain('2 pages so far')
      expect(page.text()).toContain(B)
    })

    test('is one the site blocks in the middle of a list', async () => {
      await list(answerOf([A, B], { total: 4, cursor: 'after-b' }))
      await press('Load more')
      await settle(1, 'resolve', answerOf([]))
      expect(page.text()).toContain('2 of 4 pages')
      expect(buttonNamed('Load more')).toBeUndefined()

      await press('Read again')
      expect(sent(2)).toMatchObject({ cursor: 'after-b', force: true })
      await settle(2, 'resolve', answerOf([C, D], { total: 4 }))
      expect(page.text()).toContain('4 pages')
      expect(buttonNamed('Copy all')).toBeDefined()
    })

    test('without a cursor is not shown as the whole list', async () => {
      await list(partial([A, B]))
      expect(page.text()).toContain('2 pages so far')
      expect(buttonNamed('Copy loaded')).toBeDefined()
      expect(buttonNamed('Copy all')).toBeUndefined()
    })

    test('without a cursor can be read again as often as needed', async () => {
      await list(partial([]))
      await press('Read again')
      await settle(1, 'resolve', partial([]))
      await press('Read again')
      expect(sent(2)).toMatchObject({ force: true })
    })

    test('says it is loading, so the same outcome is announced again', async () => {
      await list(partial([A]))
      expect(status()).toBe('1 page so far')
      await press('Read again')
      expect(status()).toBe('Loading…')
      await settle(1, 'resolve', partial([A]))
      expect(status()).toBe('1 page so far')
    })

    test('with no page says the site was slow and offers a repeat', async () => {
      await list(partial([]))
      expect(page.text()).toContain('The site was too slow to list its pages.')
      expect(page.text()).not.toContain('No pages found')
      await page.focus(buttonNamed('Read again'))
      await press('Read again')
      await settle(1, 'resolve', answerOf([A]))
      const [count] = page.all(node => node.attributes.tabindex === '-1')
      expect(count.textContent).toBe('1 page')
      expect(count.focusRuns).toBe(1)
    })
  })

  describe('the page around a list', () => {
    const nodesNamed = name => page.all(node => node.nodeName === name)
    test('ignores a path filter the query does not give as text', async () => {
      globalThis.__query.value = { url: 'example.com', include: { a: '1' } }
      await mount()
      expect(page.props(pathField()).value).toBe('')
      expect(requests[0].options).toEqual(NO_FILTERS)
    })

    test('shows the filter of the history entry when the list is the same', async () => {
      await mount()
      await page.type(pathField(), '/blog/*')
      await submit('example.com')
      await settle(0, 'resolve', FOUND)
      await goBackTo('?url=example.com&include=blog/*')
      expect(page.props(pathField()).value).toBe('blog/*')
      expect(requests).toHaveLength(1)
    })

    test('keeps an invalid address out of the query', async () => {
      await mount()
      await submit('nope')
      expect(globalThis.__query.value).toEqual({})
    })

    test('asks again when submitted while still loading', async () => {
      await mount()
      await submit('example.com')
      await submit('example.com')
      expect(requests).toHaveLength(2)
    })

    test('lists an example without the filters of the form', async () => {
      await mount()
      await page.type(pathField(), '/blog/*')
      const [example] = page.all(
        node =>
          node.nodeName === 'A' &&
          page.props(node).href.startsWith('/tools/sitemap?url=')
      )
      await page.run(() =>
        page.props(example).onClick({
          button: 0,
          preventDefault () {
            this.defaultPrevented = true
          }
        })
      )
      expect(page.props(pathField()).value).toBe('')
      expect(requests[0].options).toEqual(NO_FILTERS)
    })

    test('still offers to read again when the repeat fails and has no cursor', async () => {
      await list(answerOf([FOUND_URL], { errors: [LATE] }))
      await press('Read again')
      await settle(1, 'reject', { code: 'ETIMEOUT' })
      expect(buttonNamed('Read again')).toBeDefined()
    })

    test('clears the failure while it tries again', async () => {
      await list(answerOf([FOUND_URL], { total: 2, cursor: 'next' }))
      await press('Load more')
      await settle(1, 'reject', { code: 'ETIMEOUT' })
      await press('Try again')
      expect(page.text()).not.toContain('Request timed out')
    })

    test('does not ask to reload a list that can be read again', async () => {
      await list(answerOf([FOUND_URL], { total: 3, errors: [LATE] }))
      expect(page.text()).not.toContain('Reload this page later')
    })

    test('does not speak of a missing part before loading more', async () => {
      await list(answerOf([FOUND_URL], { total: 2, cursor: 'next' }))
      expect(page.text()).not.toContain('did not send everything')
    })

    test('announces that there is no page', async () => {
      await list(answerOf([]))
      expect(status()).toBe('No pages found on this site.')
      expect(buttonNamed('Copy all')).toBeUndefined()
    })

    test('leaves the focus alone when the list arrives whole', async () => {
      globalThis.__query.value = { url: 'example.com' }
      await mount()
      page.document.activeElement = page.document.body
      await settle(0, 'resolve', FOUND)
      const [count] = page.all(node => node.attributes.tabindex === '-1')
      expect(count.focusRuns).toBeFalsy()
    })

    test('shows no date, and promises none, when the site gives none', async () => {
      await list({ ...FOUND, pages: [{ url: FOUND_URL, lastmod: null }] })
      expect(page.text()).toContain('On example.com.')
      expect(nodesNamed('TIME')).toHaveLength(0)
    })

    test('shows a date it cannot read as the site wrote it', async () => {
      await list({ ...FOUND, pages: [{ url: FOUND_URL, lastmod: 'last May' }] })
      expect(nodesNamed('TIME')[0].textContent).toBe('last May')
    })
  })

  test('a list that could not be read does not claim the site has no pages', async () => {
    const error = {
      url: 'https://example.com/sitemap.xml',
      code: 'EBLOCKED',
      message: 'The site blocked the request'
    }
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', answerOf([], { errors: [error] }))
    expect(page.text()).toContain('No page of this site could be listed.')
    expect(page.text()).not.toContain('No pages found')
  })

  test('a filter over sitemaps not all read says where it looked', async () => {
    const error = {
      url: 'https://example.com/old.xml',
      code: 'ESTATUS',
      message: 'The sitemap answered 404'
    }
    await mount()
    await page.type(pathField(), '/nope')
    await submit('example.com')
    await settle(0, 'resolve', answerOf([], { errors: [error] }))
    expect(page.text()).toContain(
      'No page matches /nope in what could be read.'
    )
  })

  test('a site with nothing to list says so', async () => {
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', answerOf([]))
    expect(page.text()).toContain('No pages found on this site.')
  })

  describe('a site with no sitemap that can be read', () => {
    const NO_SITEMAP = 'No sitemap could be read'

    test('says that the list has only the links of the home page', async () => {
      const note =
        'No sitemap could be read, so this list has only the links on the home page of example.com. The site may have more pages.'
      await list(answerOf([FOUND_URL], { source: 'links' }))
      expect(page.text().split(note)).toHaveLength(3)
      expect(status()).toBe(`1 page. ${note}`)
      expect(requests).toHaveLength(1)
    })

    test('says where it looked when there is no page', async () => {
      const note =
        'No sitemap could be read, so only the links on the home page of example.com were checked. The site may have more pages.'
      await list(answerOf([], { source: 'links' }))
      expect(page.text().split(note)).toHaveLength(3)
      expect(status()).toBe(`No pages found on this site. ${note}`)
    })

    test('keeps the dots of a pattern that matched no page', async () => {
      await mount()
      await page.type(pathField(), '/*.html')
      await submit('example.com')
      await settle(0, 'resolve', answerOf([], { source: 'links' }))
      expect(status()).toBe(
        'No page matches /*.html. Use * for any text, such as /blog/*. No sitemap could be read, so only the links on the home page of example.com were checked. The site may have more pages.'
      )
    })

    test.each(['sitemap', undefined])(
      'is not what a source of %s means',
      async source => {
        await list(answerOf([FOUND_URL], { source }))
        expect(page.text()).not.toContain(NO_SITEMAP)
        expect(status()).toBe('1 page')
      }
    )
  })

  test('a site over the 500 sitemaps is not read again', async () => {
    const url = 'https://example.com/'
    const message = 'Only 500 sitemaps are read per request. Not read: 120'
    await mount()
    await submit('example.com')
    await settle(
      0,
      'resolve',
      answerOf([FOUND_URL], {
        total: 1,
        cursor: 'x',
        errors: [{ url, code: 'EMAXFILES', message }]
      })
    )
    expect(page.text()).toContain(message)
    expect(page.text()).toContain('1 page so far')
    expect(buttonNamed('Read again')).toBeUndefined()
    expect(buttonNamed('Load more')).toBeDefined()
  })

  test('a list that ends before its total says so', async () => {
    await mount()
    await submit('example.com')
    await settle(
      0,
      'resolve',
      answerOf([FOUND_URL], { total: 10, cursor: 'x' })
    )
    await page.run(() => {
      page.props(buttonNamed('Load more')).onClick()
    })
    await settle(1, 'resolve', answerOf([OTHER_URL], { total: 8 }))
    expect(page.text()).toContain('2 of 10 pages')
    expect(page.text()).toContain('Reload this page later to list it again.')
    expect(buttonNamed('Copy loaded')).toBeDefined()
    expect(buttonNamed('Read again')).toBeUndefined()
  })

  test('a full list of problems says there can be more', async () => {
    const errors = Array.from({ length: 100 }, (_, index) => ({
      url: `https://example.com/${index}.xml`,
      code: 'ESTATUS',
      message: 'The sitemap answered 503'
    }))
    await mount()
    await submit('example.com')
    await settle(0, 'resolve', answerOf([FOUND_URL], { errors }))
    expect(page.text()).toContain('100 or more problems while reading')
  })
})
