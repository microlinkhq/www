import { createElement } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Hero } from '../../../../../../src/components/pages/image-extractor/hero'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock(
  '../../../../../../src/components/pages/image-extractor/hero/use-image-extractor-state',
  () => ({
    useImageExtractorState: () => ({
      inputUrl: '',
      inputError: '',
      currentUrl: 'https://example.com',
      images: globalThis.__images,
      error: null,
      isLoading: false,
      handleSubmit () {},
      handleChange () {},
      handleKeyDown () {},
      handleBlur () {},
      handleExample () {},
      retry () {}
    })
  })
)
vi.mock('components/pages/image-extractor/result', () => ({
  ImagesResult: () => null
}))
vi.mock('components/hook/use-referrer-policy', () => ({
  useReferrerPolicy: () => {}
}))

const image = name => ({ url: `https://example.com/${name}.png` })

describe('what a screen reader hears', () => {
  let page

  const announced = async images => {
    globalThis.__images = images
    page = await mountInFakeDom(createElement(Hero), {
      window: {
        location: { search: '' },
        getComputedStyle: () => ({ 'font-size': '16px' })
      }
    })
    const [region] = page.all(node => node.attributes?.role === 'status')
    return region.textContent
  }

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
    delete globalThis.__images
  })

  test.each([
    ['nothing before a page is opened', null, ''],
    ['that a page has no images', [], 'No images found on this page.'],
    ['one image', [image('a')], '1 image found.'],
    ['how many images', [image('a'), image('b')], '2 images found.']
  ])('is %s', async (_, images, message) => {
    expect(await announced(images)).toBe(message)
  })
})
