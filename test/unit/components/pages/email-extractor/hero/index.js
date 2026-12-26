import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { Hero } from '../../../../../../src/components/pages/email-extractor/hero'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock(
  '../../../../../../src/components/pages/email-extractor/hero/use-email-extractor-state',
  () => ({ useEmailExtractorState: () => globalThis.__hero.state })
)
vi.mock('components/pages/email-extractor/result', () => ({
  ContactsResult: props => {
    globalThis.__hero.results.push(props.result)
    return null
  }
}))
vi.mock('components/patterns/ApiError/ToolError', () => ({
  ToolError: props => {
    globalThis.__hero.errors.push(props)
    return null
  }
}))
vi.mock('components/patterns/Tools/ToolLoadingState', () => ({
  ToolLoadingState: props => {
    globalThis.__hero.loading.push(props)
    return null
  }
}))
vi.mock('components/elements/Input/InputIcon', () => ({
  default: {
    Microlink: props => {
      globalThis.__hero.icons.push(props.url)
      return null
    }
  }
}))
vi.mock('components/hook/use-referrer-policy', () => ({
  useReferrerPolicy: vi.fn()
}))

const EMPTY = { emails: [], phones: [], countries: [] }
const FOUND = { ...EMPTY, emails: ['a@example.com'] }

const idle = {
  inputError: '',
  result: null,
  error: null,
  isLoading: false,
  handleChange () {},
  handleSubmit () {},
  retry () {}
}

describe('email extractor hero', () => {
  let page
  let hero

  const mount = async (
    { page: pageState, pasted, ...state } = {},
    props = {}
  ) => {
    hero.state = {
      input: 'page',
      countries: [],
      handleInput: vi.fn(),
      handleCountries: vi.fn(),
      ...state,
      page: { ...idle, inputUrl: '', ...pageState },
      pasted: { ...idle, text: '', ...pasted }
    }
    page = await mountInFakeDom(createElement(Hero, props), {
      window: {
        location: { search: '' },
        getComputedStyle: () => ({ 'font-size': '16px' }),
        matchMedia: () => ({ matches: false })
      }
    })
  }
  const byId = id => page.all(node => node.attributes?.id === id)[0]
  const isHidden = value =>
    'hidden' in byId(`email-extractor-panel-${value}`).attributes
  const announced = () =>
    page.all(node => node.attributes?.role === 'status')[0].textContent
  const selects = () => page.all(node => node.nodeName === 'SELECT')
  const choose = (index, value) =>
    page.run(() => page.props(selects()[index]).onChange({ target: { value } }))

  beforeEach(() => {
    hero = globalThis.__hero = {
      results: [],
      errors: [],
      loading: [],
      icons: []
    }
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    delete globalThis.__hero
  })

  test('tells no site that its link was opened here', async () => {
    await mount()
    expect(useReferrerPolicy).toHaveBeenCalledWith('no-referrer')
  })

  test('shows one input at a time', async () => {
    await mount()
    expect([isHidden('page'), isHidden('text')]).toEqual([false, true])
    expect([hero.results, hero.errors, hero.loading]).toEqual([[], [], []])
    expect(announced()).toBe('')
    await page.unmount()
    await mount({ input: 'text' })
    expect([isHidden('page'), isHidden('text')]).toEqual([true, false])
  })

  test('shows the icon of the site being typed', async () => {
    await mount()
    expect(hero.icons.at(-1)).toBeUndefined()
    await page.unmount()
    await mount({ page: { inputUrl: '  ' } })
    expect(hero.icons.at(-1)).toBeUndefined()
    await page.unmount()
    await mount({ page: { inputUrl: ' example.com ' } })
    expect(hero.icons.at(-1)).toBe('https://example.com')
  })

  test('shows and hands over the result of the open page', async () => {
    const onPageResult = vi.fn()
    await mount({ page: { result: FOUND } }, { onPageResult })
    expect(hero.results.at(-1)).toBe(FOUND)
    expect(onPageResult.mock.calls).toEqual([[FOUND]])
    expect(announced()).toBe('1 email and 0 phone numbers found.')
  })

  test('hands over no result while there is none', async () => {
    const onPageResult = vi.fn()
    await mount({ pasted: { result: FOUND } }, { onPageResult })
    expect(onPageResult).not.toHaveBeenCalled()
    expect(hero.results).toEqual([])
  })

  test('shows the result of the text, not of the page', async () => {
    await mount({
      input: 'text',
      page: { result: FOUND },
      pasted: { result: EMPTY }
    })
    expect(hero.results.at(-1)).toBe(EMPTY)
    expect(announced()).toBe('No emails or phone numbers found.')
  })

  test('shows that a page is loading, and not a text', async () => {
    await mount({ input: 'text', pasted: { isLoading: true } })
    expect(hero.loading).toEqual([])
    await page.unmount()
    await mount({ page: { isLoading: true } })
    expect(hero.loading.at(-1).label).toBe('Finding contacts')
  })

  test('explains what failed and offers to retry it', async () => {
    const failed = { error: { message: 'why' }, retry: () => {} }
    await mount({ page: failed })
    expect(hero.errors.at(-1).fallback).toContain('without signing in')
    expect(hero.errors.at(-1).onRetry).toBe(failed.retry)
    await page.unmount()
    await mount({ input: 'text', pasted: failed })
    expect(hero.errors.at(-1).fallback).toBe('why')
    expect(hero.errors.at(-1).onRetry).toBe(failed.retry)
  })

  test('ties the message about the text to its field', async () => {
    await mount({ input: 'text' })
    const field = () => page.props(byId('email-extractor-text'))
    expect(field()['aria-invalid']).toBe(false)
    expect(field()['aria-describedby']).toBe('email-extractor-text-privacy')
    await page.unmount()
    await mount({ input: 'text', pasted: { inputError: 'Paste some text' } })
    expect(field()['aria-invalid']).toBe(true)
    expect(field()['aria-describedby']).toBe(
      'email-extractor-text-error email-extractor-text-privacy'
    )
    expect(byId('email-extractor-text-error').textContent).toBe(
      'Paste some text'
    )
  })

  test.each([
    ['Enter', { metaKey: true }, 1],
    ['Enter', { ctrlKey: true }, 1],
    ['Enter', {}, 0],
    ['a', { metaKey: true }, 0]
  ])('%s with %o submits the text %i times', async (key, held, times) => {
    await mount({ input: 'text' })
    const requestSubmit = vi.fn()
    const preventDefault = vi.fn()
    await page.press(byId('email-extractor-text'), key, {
      ...held,
      preventDefault,
      currentTarget: { form: { requestSubmit } }
    })
    expect(requestSubmit).toHaveBeenCalledTimes(times)
    expect(preventDefault).toHaveBeenCalledTimes(times)
  })

  test('offers one more country until there are five', async () => {
    await mount()
    expect(selects()).toHaveLength(1)
    expect(page.byLabel('Phone country')).toBe(selects()[0])
    expect(selects()[0].options[0].textContent).toBe('Phone country…')
    await page.unmount()
    await mount({ countries: ['US'] })
    expect(selects()).toHaveLength(2)
    expect(page.byLabel('Phone country 2').options[0].textContent).toBe(
      'Add a country…'
    )
    await page.unmount()
    await mount({ countries: ['US', 'GB', 'ES', 'FR', 'DE'] })
    expect(selects()).toHaveLength(5)
  })

  test('adds, changes and removes a country in its place', async () => {
    await mount({ countries: ['US', 'GB'] })
    await choose(2, 'ES')
    await choose(0, 'FR')
    await choose(0, '')
    expect(hero.state.handleCountries.mock.calls).toEqual([
      [['US', 'GB', 'ES']],
      [['FR', 'GB']],
      [['GB']]
    ])
  })

  test('a country can be chosen once', async () => {
    await mount({ countries: ['US', 'GB'] })
    const option = value =>
      page.props(
        selects()[0].options.find(node => page.props(node).value === value)
      )
    expect(option('GB').disabled).toBe(true)
    expect(option('US').disabled).toBe(false)
    expect(option('ES').disabled).toBe(false)
  })
})
