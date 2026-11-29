import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  getBrandHostname,
  loadBrand,
  useDomainBrand
} from '../../../../../../src/components/pages/home/hero/use-domain-brand'

const RED = [229, 9, 20, 255]
const BLACK = [0, 0, 0, 255]

const requested = []
let respond
let readPixels

const visitFrom = (hostname, Image = FakeImage) =>
  vi.stubGlobal('window', {
    Image,
    HTMLIFrameElement: class {},
    location: { hostname }
  })

class FakeImage {
  get src () {
    return requested.at(-1).src
  }

  set src (value) {
    requested.push({ src: value, crossOrigin: this.crossOrigin })
    queueMicrotask(() => (respond() ? this.onload() : this.onerror()))
  }
}

beforeEach(() => {
  requested.length = 0
  respond = () => true
  readPixels = () => RED
  visitFrom('microlink.io')
  vi.stubGlobal('document', {
    createElement: () => ({
      getContext: () => ({
        drawImage () {},
        getImageData: () => ({ data: Uint8ClampedArray.from(readPixels()) })
      })
    })
  })
})

afterEach(() => vi.unstubAllGlobals())

describe('loadBrand', () => {
  test('returns the icon and the tint read from it', async () => {
    const brand = await loadBrand('red.test')
    expect(brand.icon).toBe(requested[0].src)
    expect(new URL(brand.icon).pathname).toBe('/domain/red.test')
    expect(brand.tint).toEqual({
      color: expect.any(String),
      background: expect.any(String),
      border: expect.any(String)
    })
  })

  test('encodes the hostname in the icon url', async () => {
    await loadBrand('a b.test')
    expect(requested[0].src).toContain('/domain/a%20b.test?')
  })

  test('asks for a missing icon to fail and for pixels it can read', async () => {
    await loadBrand('cors.test')
    expect(new URL(requested[0].src).searchParams.get('fallback')).toBe('false')
    expect(requested[0].crossOrigin).toBe('anonymous')
  })

  test('sends the token only from the site it is allowed on', async () => {
    const tokenSent = () =>
      new URL(requested.at(-1).src).searchParams.has('token')
    await loadBrand('production.test')
    expect(tokenSent()).toBe(true)
    visitFrom('localhost')
    await loadBrand('localhost.test')
    expect(tokenSent()).toBe(false)
    visitFrom('preview-microlink.vercel.app')
    await loadBrand('preview.test')
    expect(tokenSent()).toBe(false)
  })

  test('requests each icon once, also while it is still loading', async () => {
    await Promise.all([loadBrand('once.test'), loadBrand('once.test')])
    await loadBrand('once.test')
    expect(requested).toHaveLength(1)
  })

  test('keeps the icon without a tint when it is grayscale or unreadable', async () => {
    readPixels = () => BLACK
    expect(await loadBrand('gray.test')).toMatchObject({
      icon: expect.any(String),
      tint: null
    })
    readPixels = () => {
      throw new Error('SecurityError')
    }
    expect(await loadBrand('tainted.test')).toMatchObject({
      icon: expect.any(String),
      tint: null
    })
  })

  test('asks only once for an icon that fails', async () => {
    respond = () => false
    expect(await loadBrand('missing.test')).toBe(null)
    expect(await loadBrand('missing.test')).toBe(null)
    expect(requested).toHaveLength(1)
  })
})

describe('getBrandHostname', () => {
  test.each([
    ['https://apple.com', 'apple.com'],
    ['https://user:pw@en.wikipedia.org:8443/wiki?q=1#top', 'en.wikipedia.org'],
    ['https://bücher.de', 'xn--bcher-kva.de'],
    ['https://b%C3%BCcher.de', 'xn--bcher-kva.de'],
    ['https://apple.com./', 'apple.com'],
    ['https://foo.bar%2Ecom', 'foo.bar.com'],
    ['https://пример.рф', 'xn--e1afmkfd.xn--p1ai'],
    ['https://apple.com/a—b”', 'apple.com'],
    ['https://apple.com/a%E2%80%94b', 'apple.com'],
    ['https://a_b.example.co', 'a_b.example.co'],
    ['https://mylan.com', 'mylan.com'],
    ['https://corp.com', 'corp.com'],
    ['https://foo.xlan', 'foo.xlan']
  ])('%s is looked up as %s only', (url, hostname) => {
    expect(getBrandHostname(url)).toBe(hostname)
  })

  test.each([
    '',
    'https://s',
    'https://secret',
    'http://localhost:3000',
    'http://app.localhost',
    'http://192.168.1.1/admin',
    'http://10.0.0.12',
    'http://[::1]:80/',
    'http://[::ffff:1.2.3.4]',
    'https://a.b',
    'https://a..com',
    'http://nas.lan',
    'http://wiki.intra',
    'http://kube.default.svc',
    'http://intra.corp',
    'http://db.internal',
    'http://printer.local.',
    'http://router.home.arpa',
    'http://nas.lan,',
    'http://nas.lan-',
    'http://nas.lan”',
    'http://nas.lan—',
    'http://nas.lan…',
    'HTTP://nas.lan™',
    'https://nas.lan%E2%84%A2',
    'http://jenkins.internal)',
    'http://db.corp;',
    'http://wiki.intra!',
    'https://apple.com,',
    'https://-payroll-.com',
    'https://-foo.com',
    'https://foo-.com',
    'https://*.foo.com',
    'https://{a}.com',
    'https://%zz.com'
  ])('%s is never sent anywhere', url => {
    expect(getBrandHostname(url)).toBe('')
  })
})

describe('useDomainBrand', () => {
  const SETTLED_MS = 1000
  let root
  let brand

  const Probe = ({ hostname }) => {
    brand = useDomainBrand(hostname)
    return null
  }

  const type = hostname =>
    act(async () => root.render(createElement(Probe, { hostname })))

  const wait = ms => act(async () => vi.advanceTimersByTimeAsync(ms))

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    const listeners = { addEventListener () {}, removeEventListener () {} }
    Object.assign(globalThis.document, listeners, { nodeType: 9 })
    root = createRoot({
      ...listeners,
      nodeType: 1,
      nodeName: 'DIV',
      tagName: 'DIV',
      namespaceURI: 'http://www.w3.org/1999/xhtml',
      ownerDocument: globalThis.document
    })
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
  })

  test('loads the brand once typing settles', async () => {
    await type('settle.co')
    await wait(400)
    await type('settle.com')
    await wait(400)
    expect(requested).toHaveLength(0)
    await wait(SETTLED_MS)
    expect(requested).toHaveLength(1)
    expect(brand.icon).toContain('/settle.com?')
  })

  test('drops the brand as soon as the domain changes or goes away', async () => {
    await type('first.com')
    await wait(SETTLED_MS)
    expect(brand.icon).toContain('/first.com?')
    await type('second.com')
    expect(brand).toBe(null)
    await wait(SETTLED_MS)
    expect(brand.icon).toContain('/second.com?')
    await type('')
    expect(brand).toBe(null)
  })

  test('a slow icon never replaces the brand of a newer domain', async () => {
    const pending = []
    class SlowImage extends FakeImage {
      get src () {
        return super.src
      }

      set src (value) {
        requested.push({ src: value })
        pending.push(this)
      }
    }
    visitFrom('microlink.io', SlowImage)
    await type('slow.com')
    await wait(SETTLED_MS)
    await type('fast.com')
    await wait(SETTLED_MS)
    await act(async () => pending[1].onload())
    expect(brand.icon).toContain('/fast.com?')
    await act(async () => pending[0].onload())
    expect(brand.icon).toContain('/fast.com?')
  })

  test('never requests an icon without a domain', async () => {
    await type('')
    await wait(SETTLED_MS)
    expect(requested).toHaveLength(0)
    expect(brand).toBe(null)
  })
})
