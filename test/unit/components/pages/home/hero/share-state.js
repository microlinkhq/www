import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

import { PRODUCTS } from '../../../../../../src/components/pages/home/catalog'
import { derive } from '../../../../../../src/components/pages/home/hero/constants'
import {
  readSharedState,
  writeSharedState
} from '../../../../../../src/components/pages/home/hero/share-state'

const heroFile = name =>
  fs.readFileSync(
    path.join(process.cwd(), 'src/components/pages/home/hero', name),
    'utf8'
  )

const withSearch = search => {
  window.location.search = search
}

describe('hero share links', () => {
  const hadWindow = 'window' in globalThis
  const previousWindow = globalThis.window
  let replaced

  beforeEach(() => {
    replaced = null
    globalThis.window = {
      location: { search: '', pathname: '/', hash: '' },
      history: {
        state: { keep: true },
        replaceState: (state, title, url) => {
          replaced = { state, title, url }
        }
      }
    }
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

  test('every catalog product key is kept', () => {
    for (const key of Object.keys(PRODUCTS)) {
      withSearch(`?q=https://github.com&product=${key}`)
      expect(readSharedState().product, key).toBe(key)
    }
  })

  test('an unknown product key is dropped', () => {
    withSearch('?q=https://github.com&product=not-a-product')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: null
    })
  })

  test.each(['constructor', '__proto__', 'toString'])(
    'an inherited object key %s is not a product',
    key => {
      withSearch(`?q=https://github.com&product=${key}`)
      expect(readSharedState().product).toBe(null)
    }
  )

  test('a missing product key stays empty', () => {
    withSearch('?q=https://github.com')
    expect(readSharedState()).toEqual({
      q: 'https://github.com',
      product: null
    })
  })

  test('a link without a query is ignored', () => {
    withSearch('?product=brand')
    expect(readSharedState()).toBe(null)
  })

  test('a blank query is ignored', () => {
    withSearch('?q=   &product=brand')
    expect(readSharedState()).toBe(null)
  })

  test('writing a share link keeps the catalog product and the current path', () => {
    window.location.pathname = '/brand'
    window.location.hash = '#demo'
    window.location.search = '?utm=1'
    writeSharedState('get brand of stripe.com', 'brand')
    expect(replaced).toEqual({
      state: { keep: true },
      title: '',
      url: '/brand?utm=1&q=get+brand+of+stripe.com&product=brand#demo'
    })
  })

  test('writing a share link without a product drops the product key', () => {
    window.location.search = '?q=old&product=logo'
    writeSharedState('https://github.com', null)
    expect(replaced.url).toBe('/?q=https%3A%2F%2Fgithub.com')
  })

  test('share links stay idle when there is no window', () => {
    delete globalThis.window
    expect(readSharedState()).toBe(null)
    expect(() => writeSharedState('https://github.com', 'brand')).not.toThrow()
  })

  test('the hero reads and writes share links from the share-state module', () => {
    const hero = heroFile('index.js')
    const attract = heroFile('use-attract-cycle.js')
    const requests = heroFile('requests.js')
    expect(hero).toContain(
      "import { readSharedState, writeSharedState } from './share-state'"
    )
    expect(attract).toContain("import { readSharedState } from './share-state'")
    expect(requests).not.toContain('readSharedState')
    expect(requests).not.toContain('writeSharedState')
  })
})
