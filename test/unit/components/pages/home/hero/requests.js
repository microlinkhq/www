import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { derive } from '../../../../../../src/components/pages/home/hero/constants'
import { readSharedState } from '../../../../../../src/components/pages/home/hero/requests'

const withSearch = search => {
  window.location.search = search
}

describe('hero share links', () => {
  const hadWindow = 'window' in globalThis
  const previousWindow = globalThis.window

  beforeEach(() => {
    globalThis.window = { location: { search: '' } }
  })

  afterEach(() => {
    if (hadWindow) globalThis.window = previousWindow
    else delete globalThis.window
  })

  test('a retired logo product opens Brand even when the saved text is a bare URL', () => {
    withSearch('?q=https://github.com&product=logo')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: 'brand'
    })
    expect(derive('https://github.com', 'brand').vertical).toBe('brand')
  })

  test('a retired logo product still wins over text that names another vertical', () => {
    withSearch('?q=take screenshot of github.com&product=logo')
    expect(readSharedState().product).toBe('brand')
    expect(derive('take screenshot of github.com', 'brand').vertical).toBe(
      'brand'
    )
  })

  test('a current product key is kept', () => {
    withSearch('?q=https://github.com&product=brand')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: 'brand'
    })
    withSearch('?q=take screenshot of apple.com&product=screenshot')
    expect(readSharedState().product).toBe('screenshot')
  })

  test('an unknown product key is dropped', () => {
    withSearch('?q=https://github.com&product=not-a-product')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: null
    })
  })

  test('a missing product key stays empty', () => {
    withSearch('?q=https://github.com')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: null
    })
  })
})
