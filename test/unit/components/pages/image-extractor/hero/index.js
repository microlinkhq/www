import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/image-extractor/hero'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock(
  '../../../../../../src/components/pages/image-extractor/hero/use-image-extractor-state',
  () => ({
    useImageExtractorState: () => ({
      inputUrl: '',
      inputError: '',
      currentUrl: 'example.com/gallery',
      images: null,
      error: null,
      isLoading: false,
      handleSubmit () {},
      handleChange () {},
      handleKeyDown () {},
      handleBlur () {},
      handleExample () {},
      retry: globalThis.__hero.retry,
      ...globalThis.__hero.state
    })
  })
)
vi.mock('components/pages/image-extractor/result', () => ({
  ImagesResult: props => {
    globalThis.__hero.results.push(props)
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

const image = name => ({ url: `https://example.com/${name}.png` })

describe('image extractor hero', () => {
  let page
  let hero

  const mount = async state => {
    hero.state = state
    page = await mountInFakeDom(createElement(Hero), {
      window: {
        location: { search: '' },
        getComputedStyle: () => ({ 'font-size': '16px' })
      }
    })
  }
  const announced = () =>
    page.all(node => node.attributes?.role === 'status')[0].textContent

  beforeEach(() => {
    hero = globalThis.__hero = {
      retry: () => {},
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

  test('tells no site where its images are shown', async () => {
    await mount({})
    expect(useReferrerPolicy).toHaveBeenCalledWith('no-referrer')
  })

  test('shows only the form before a page is opened', async () => {
    await mount({})
    expect(announced()).toBe('')
    expect([hero.results, hero.errors, hero.loading]).toEqual([[], [], []])
    expect(hero.icons.at(-1)).toBeUndefined()
  })

  test('shows the icon of the site being typed', async () => {
    await mount({ inputUrl: ' example.com ' })
    expect(hero.icons.at(-1)).toBe('https://example.com')
  })

  test('shows that it is looking', async () => {
    await mount({ isLoading: true })
    expect(hero.loading.at(-1).label).toBe('Finding images')
  })

  test('explains a page it could not open and offers to retry', async () => {
    const error = { code: 'EFATAL' }
    await mount({ error })
    const shown = hero.errors.at(-1)
    expect(shown.error).toBe(error)
    expect(shown.onRetry).toBe(hero.retry)
    expect(shown.fallback).toContain('without signing in')
  })

  test('lists the images against the full address of their page', async () => {
    const images = [image('a')]
    await mount({ images })
    expect(hero.results.at(-1)).toMatchObject({
      images,
      pageUrl: 'https://example.com/gallery'
    })
  })

  test.each([
    ['that a page has no images', [], 'No images found on this page.'],
    ['one image', [image('a')], '1 image found.'],
    ['how many images', [image('a'), image('b')], '2 images found.']
  ])('announces %s', async (_, images, message) => {
    await mount({ images })
    expect(announced()).toBe(message)
  })
})
