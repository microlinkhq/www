import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../../utils/headless-root'

const mocks = vi.hoisted(() => ({
  query: {},
  setQuery: () => {},
  fetchBrand: () => {}
}))

vi.mock('components/hook/use-query-state', async () => {
  const { useState } = await import('react')
  return {
    useQueryState: () => {
      const [query, setQuery] = useState(mocks.query)
      const update = (...args) => {
        mocks.setQuery(...args)
        const [next, options] = args
        setQuery(previous =>
          options?.replace ? next : { ...previous, ...next }
        )
      }
      return [query, update]
    }
  }
})

vi.mock('components/hook/use-forced-error', () => ({
  useForcedError: error => error
}))

vi.mock('helpers/get-brand', async importOriginal => ({
  ...(await importOriginal()),
  fetchBrand: (...args) => mocks.fetchBrand(...args)
}))

const { useDesignMdState } = await import(
  '../../../../../../src/components/pages/design-md/hero/use-design-md-state'
)

const deferred = () => {
  const handle = {}
  handle.promise = new Promise((resolve, reject) => {
    handle.resolve = resolve
    handle.reject = reject
  })
  return handle
}

let root
let view
let popstate

const renderHook = async (search = '') => {
  const Probe = () => {
    view = useDesignMdState()
    return null
  }
  root = createHeadlessRoot({
    window: {
      location: { search },
      addEventListener: (type, listener) => {
        if (type === 'popstate') popstate = listener
      },
      removeEventListener () {}
    }
  })
  await act(async () => root.render(createElement(Probe)))
}

beforeEach(async () => {
  mocks.query = {}
  mocks.setQuery = vi.fn()
  mocks.fetchBrand = vi.fn()
  popstate = undefined
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

test('a superseded request never replaces the newer result or clears its spinner', async () => {
  await renderHook()
  const first = deferred()
  const second = deferred()
  mocks.fetchBrand
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise)

  await act(async () => {
    view.submit('first.com')
    view.submit('second.com')
  })
  await act(async () => first.resolve({ name: 'first' }))
  expect(view.isLoading).toBe(true)
  expect(view.result).toBe(null)

  await act(async () => second.resolve({ name: 'second' }))
  expect(view.isLoading).toBe(false)
  expect(view.result).toEqual({
    brand: { name: 'second' },
    url: 'https://second.com'
  })
})

test('a superseded failure never shows its error', async () => {
  await renderHook()
  const first = deferred()
  mocks.fetchBrand
    .mockReturnValueOnce(first.promise)
    .mockResolvedValueOnce({ name: 'second' })

  await act(async () => {
    view.submit('first.com')
    view.submit('second.com')
  })
  await act(async () => first.reject(new Error('boom')))
  expect(view.error).toBe(null)
  expect(view.result.brand).toEqual({ name: 'second' })
})

test('a failed request shows its error and stops loading', async () => {
  await renderHook()
  mocks.fetchBrand.mockRejectedValueOnce(new Error('This page has no HTML'))
  await act(async () => view.submit('acme.com'))
  expect(view.isLoading).toBe(false)
  expect(view.result).toBe(null)
  expect(view.error.message).toBe('This page has no HTML')
})

test('submitting writes the domain to the URL and asks in the chosen scheme', async () => {
  mocks.query = { colorScheme: 'dark' }
  await renderHook()
  mocks.fetchBrand.mockResolvedValueOnce({})
  await act(async () => view.submit('  acme.com  '))
  expect(mocks.setQuery).toHaveBeenCalledWith({ url: 'acme.com' })
  expect(mocks.fetchBrand).toHaveBeenCalledWith('https://acme.com', {
    colorScheme: 'dark'
  })
  expect(view.inputUrl).toBe('acme.com')
  expect(view.currentUrl).toBe('acme.com')
})

test('the URL loads once on mount, not again on every query change', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.changeColorScheme('dark'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('an empty or malformed domain asks again without a request', async () => {
  await renderHook()
  await act(async () => view.submit('   '))
  expect(view.inputError).toBe('Enter a domain to read.')
  await act(async () => view.submit('nodot'))
  expect(view.inputError).toBe('Enter a valid URL format.')
  expect(mocks.fetchBrand).not.toHaveBeenCalled()
})

test('a domain in the URL loads on mount without rewriting the URL', async () => {
  mocks.query = { url: 'acme.com', colorScheme: 'dark' }
  mocks.fetchBrand.mockResolvedValueOnce({ name: 'acme' })
  await renderHook()
  expect(mocks.fetchBrand).toHaveBeenCalledWith('https://acme.com', {
    colorScheme: 'dark'
  })
  expect(mocks.setQuery).not.toHaveBeenCalledWith({ url: 'acme.com' })
  expect(view.inputUrl).toBe('acme.com')
})

test('switching the scheme reloads the shown site in that scheme', async () => {
  await renderHook()
  await act(async () => view.changeColorScheme('dark'))
  expect(mocks.setQuery).toHaveBeenCalledWith({ colorScheme: 'dark' })
  expect(mocks.fetchBrand).not.toHaveBeenCalled()
  expect(view.inputError).toBe('')

  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.changeColorScheme('dark'))
  expect(mocks.fetchBrand).toHaveBeenLastCalledWith('https://acme.com', {
    colorScheme: 'dark'
  })
})

test('going back to a URL with no domain clears the result', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValueOnce({})
  await act(async () => view.submit('acme.com'))
  vi.stubGlobal('window', { ...window, location: { search: '' } })
  await act(async () => popstate())
  expect(view.result).toBe(null)
  expect(view.currentUrl).toBe('')
  expect(view.inputUrl).toBe('')
})

test('going back to a URL with a domain loads it in its scheme', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  vi.stubGlobal('window', {
    ...window,
    location: { search: '?url=acme.com&colorScheme=dark' }
  })
  await act(async () => popstate())
  expect(mocks.fetchBrand).toHaveBeenLastCalledWith('https://acme.com', {
    colorScheme: 'dark'
  })
})

test('following a link inside the page keeps the result', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({ name: 'acme' })
  await act(async () => view.submit('acme.com'))
  const { result } = view
  vi.stubGlobal('window', { ...window, location: { search: '?url=acme.com' } })
  await act(async () => popstate())
  expect(view.result).toBe(result)
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
})

test('following a link inside the empty page keeps the input error', async () => {
  await renderHook()
  await act(async () => view.submit('nodot'))
  await act(async () => popstate())
  expect(view.inputError).toBe('Enter a valid URL format.')
})

test('the shown domain under another address keeps the result', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({ name: 'acme' })
  await act(async () => view.submit('acme.com'))
  vi.stubGlobal('window', {
    ...window,
    location: { search: '?url=acme.com&colorScheme=light' }
  })
  await act(async () => popstate())
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
})

test('going back to the other scheme of the same domain loads it', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({ name: 'acme' })
  await act(async () => view.submit('acme.com'))
  await act(async () => view.changeColorScheme('dark'))
  vi.stubGlobal('window', { ...window, location: { search: '?url=acme.com' } })
  await act(async () => popstate())
  expect(
    mocks.fetchBrand.mock.calls.map(([, { colorScheme }]) => colorScheme)
  ).toEqual(['light', 'dark', 'light'])
})

test('going back syncs the query, so the scheme control matches the result', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.changeColorScheme('dark'))
  expect(view.colorScheme).toBe('dark')
  vi.stubGlobal('window', { ...window, location: { search: '?url=acme.com' } })
  await act(async () => popstate())
  expect(mocks.setQuery).toHaveBeenLastCalledWith(
    { url: 'acme.com' },
    { replace: true, navigate: false }
  )
  expect(view.colorScheme).toBe('light')
})

test('going back to a malformed domain drops the pending request', async () => {
  await renderHook()
  const pending = deferred()
  mocks.fetchBrand.mockReturnValueOnce(pending.promise)
  await act(async () => view.submit('acme.com'))
  expect(view.isLoading).toBe(true)
  vi.stubGlobal('window', { ...window, location: { search: '?url=nodot' } })
  await act(async () => popstate())
  expect(view.isLoading).toBe(false)
  expect(view.inputError).toBe('Enter a valid URL format.')
  await act(async () => pending.resolve({ name: 'acme' }))
  expect(view.result).toBe(null)
})

test('going back to a malformed domain clears the result it replaced', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({ name: 'stripe' })
  await act(async () => view.submit('stripe.com'))
  expect(view.result).not.toBe(null)
  vi.stubGlobal('window', { ...window, location: { search: '?url=nodot' } })
  await act(async () => popstate())
  expect(view.result).toBe(null)
  expect(view.currentUrl).toBe('')
  expect(view.inputUrl).toBe('nodot')
  expect(view.inputError).toBe('Enter a valid URL format.')
  await act(async () => view.changeColorScheme('dark'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
  await act(async () => view.submit('stripe.com'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('re-picking the shown example restores the input and clears its error', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.pickExample('stripe.com'))
  await act(async () => view.setInputUrl('nodot'))
  await act(async () => view.submit('nodot'))
  expect(view.inputError).toBe('Enter a valid URL format.')
  await act(async () => view.pickExample('stripe.com'))
  expect(view.inputUrl).toBe('stripe.com')
  expect(view.inputError).toBe('')
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
})

test('picking the example already shown does not ask again', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.pickExample('stripe.com'))
  expect(view.skipBlurRef.current).toBe(true)
  await act(async () => view.pickExample('stripe.com'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
  await act(async () => view.pickExample('linear.app'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('blur after Enter or Escape is skipped once', async () => {
  await renderHook()
  view.skipBlurRef.current = true
  await act(async () => view.handleBlur({ target: { value: 'acme.com' } }))
  expect(view.skipBlurRef.current).toBe(false)
})

test('blur on the last submitted domain clears the input error', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValueOnce({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.setInputError('stale'))
  await act(async () => view.handleBlur({ target: { value: ' acme.com ' } }))
  expect(view.inputError).toBe('')

  await act(async () => view.setInputError('stale'))
  await act(async () => view.handleBlur({ target: { value: 'other.com' } }))
  expect(view.inputError).toBe('stale')
})

test('submitting the domain already shown does not ask again', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValue({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.submit(' acme.com '))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(1)
  await act(async () => view.submit('other.com'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('submitting the same domain again retries after a failure', async () => {
  await renderHook()
  mocks.fetchBrand.mockRejectedValueOnce(new Error('boom'))
  await act(async () => view.submit('acme.com'))
  mocks.fetchBrand.mockResolvedValueOnce({})
  await act(async () => view.submit('acme.com'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('submitting the same domain again retries while nothing is shown', async () => {
  await renderHook()
  const pending = deferred()
  mocks.fetchBrand.mockReturnValueOnce(pending.promise).mockResolvedValue({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.submit('acme.com'))
  expect(mocks.fetchBrand).toHaveBeenCalledTimes(2)
})

test('an empty submit asks for a domain', async () => {
  await renderHook()
  await act(async () => view.submit(''))
  expect(view.inputError).toBe('Enter a domain to read.')
})

test('Escape restores the shown domain and skips the blur', async () => {
  await renderHook()
  mocks.fetchBrand.mockResolvedValueOnce({})
  await act(async () => view.submit('acme.com'))
  await act(async () => view.setInputUrl('typo.co'))
  const blur = vi.fn()
  await act(async () => view.handleKeyDown({ key: 'Escape', target: { blur } }))
  expect(view.inputUrl).toBe('acme.com')
  expect(view.skipBlurRef.current).toBe(true)
  expect(blur).toHaveBeenCalled()
})

test('Escape clears the message of a refused domain', async () => {
  await renderHook()
  await act(async () => view.submit('not a url'))
  expect(view.inputError).not.toBe('')
  const target = { blur: vi.fn() }
  await act(async () => view.handleKeyDown({ key: 'Escape', target }))
  expect(view.inputError).toBe('')
})

test('other keys leave the input alone', async () => {
  await renderHook()
  await act(async () => view.setInputUrl('typo.co'))
  const blur = vi.fn()
  await act(async () => view.handleKeyDown({ key: 'a', target: { blur } }))
  expect(view.inputUrl).toBe('typo.co')
  expect(view.skipBlurRef.current).toBe(false)
  expect(blur).not.toHaveBeenCalled()
})
