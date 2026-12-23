import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import AnimatedPage from '../../../../src/pages/tools/website-screenshot/animated'
import FullPagePage from '../../../../src/pages/tools/website-screenshot/full-page'
import ScreenshotPage from '../../../../src/pages/tools/website-screenshot'
import {
  mountToolPage,
  resizeObservers,
  storage
} from '../../../utils/tool-page'

vi.mock('@tippyjs/react', () => ({ default: ({ children }) => children }))
vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/is-ssr', () => ({
  get isSSR () {
    return typeof window === 'undefined'
  }
}))
vi.mock('components/hook/use-local-storage', async importOriginal => {
  const { importLocalStorageHook } = await import('../../../utils/tool-page')
  return importLocalStorageHook(importOriginal)
})
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [{}, () => {}]
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('helpers/microlink', () => ({
  default: { request: (...args) => globalThis.__request(...args) }
}))

const CARD_WIDTH = 1000
const NARROW_CARD_WIDTH = 600

const TOOLS = [
  ['website screenshot', ScreenshotPage, '968px', '544.5px'],
  ['full page screenshot', FullPagePage, '968px', '542px'],
  ['animated screenshot', AnimatedPage, '960px', '600px']
]

describe.each(TOOLS)('%s preview', (_, Page, maxWidth, maxHeight) => {
  let page

  const stylesWith = property =>
    page
      .all(node => page.props(node).style?.[property])
      .map(node => page.props(node).style[property])

  const mount = async () => {
    page = await mountToolPage(Page, {}, node => {
      node.offsetWidth = CARD_WIDTH
    })
  }

  const generate = async () => {
    await page.type(
      page.all(node => node.attributes.id === 'ws-url')[0],
      'https://example.com'
    )
    const [button] = page.all(
      node =>
        node.nodeName === 'BUTTON' && node.textContent.includes('Generate')
    )
    await page.click(button)
  }

  const paint = async () => {
    const [loading] = page.all(node => {
      const { onLoad, onLoadedData, style } = page.props(node)
      return onLoadedData || (onLoad && style?.opacity === 0)
    })
    const { onLoad, onLoadedData } = page.props(loading)
    await page.run(() => (onLoad || onLoadedData)({ target: loading }))
  }

  beforeEach(() => {
    storage.clear()
    vi.stubGlobal(
      '__request',
      vi.fn(async () => ({
        status: 'success',
        data: {
          screenshot: {
            url: 'https://cdn.example/shot.png',
            animated: { url: 'https://cdn.example/shot.mp4' }
          }
        },
        response: { headers: { 'x-cache-status': 'MISS' } }
      }))
    )
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('scales the preview to the card it sits in', async () => {
    await mount()
    await generate()
    expect(stylesWith('maxWidth')).toContain(maxWidth)
    expect(stylesWith('maxHeight')).toContain(maxHeight)
    await paint()
    expect(stylesWith('maxWidth')).toContain(maxWidth)
  })

  test('follows the card when it is resized', async () => {
    await mount()
    await generate()
    await page.run(() =>
      resizeObservers.forEach(({ node, resize }) => {
        node.offsetWidth = NARROW_CARD_WIDTH
        resize()
      })
    )
    expect(stylesWith('maxWidth')).toContain('568px')
  })

  test('goes back to the top when the stats open', async () => {
    await mount()
    await generate()
    await paint()
    const scrolled = page.all(node => node.nodeName === 'DIV')
    scrolled.forEach(node => {
      node.scrollTop = 200
    })
    await page.click(page.byLabel('Show stats for nerds'))
    expect(scrolled.filter(node => node.scrollTop === 0)).toHaveLength(1)
  })
})
