import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { AdblockCompare } from '../../../../src/components/pages/adblock/compare'
import { Capabilities as MetadataCapabilities } from '../../../../src/components/pages/metadata/capabilities'
import { Capabilities as PdfCapabilities } from '../../../../src/components/pages/pdf/capabilities'
import { Capabilities as ScreenshotCapabilities } from '../../../../src/components/pages/screenshot/capabilities'
import { ApiUrlBar } from '../../../../src/components/patterns/ApiUrlBar'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { renderStyles } from '../../../utils/render-styles'

vi.mock('components/elements/Text', async () => {
  const { styleOf } = await import('../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <span data-style={styleOf(css)}>{children}</span>
    )
  }
})
vi.mock('react-compare-slider', () => ({
  ReactCompareSlider: ({ onPositionChange }) => (
    <input aria-label='slider' onChange={e => onPositionChange(e.value)} />
  ),
  ReactCompareSliderImage: () => null
}))
vi.mock('components/pages/metadata/capabilities/intro', () => ({
  CapabilitiesIntro: () => null
}))
vi.mock('components/patterns/CapabilityList', () => ({
  CapabilityList: () => null
}))
vi.mock('components/patterns/Microlink/Microlink', () => ({
  default: () => null
}))

const COPIED_MS = 1500
const API = 'https://api.microlink.io'
const PRINTING_PAGE =
  'https%3A%2F%2Fdeveloper.mozilla.org%2Fen-US%2Fdocs%2FWeb%2FCSS%2FGuides%2FMedia_queries%2FPrinting'

const BARS = [
  {
    name: 'screenshot',
    wraps: true,
    element: <ScreenshotCapabilities />,
    shown: `${API}?screenshot&url=https://ft.com&adblock=true`,
    copied: `${API}?screenshot&url=https://ft.com&adblock=true`,
    slid: `${API}?screenshot&url=https://ft.com&adblock=false`
  },
  {
    name: 'adblock',
    wraps: true,
    element: <AdblockCompare />,
    shown: `${API}?screenshot&url=https://ft.com&adblock=true`,
    copied: `${API}?screenshot&url=https://ft.com&adblock=true`,
    slid: `${API}?screenshot&url=https://ft.com&adblock=false`
  },
  {
    name: 'pdf',
    element: <PdfCapabilities />,
    shown: `${API}?pdf&mediaType=screen&url=${PRINTING_PAGE}`,
    copied: `${API}?pdf&mediaType=screen&url=${PRINTING_PAGE}`
  },
  {
    name: 'metadata',
    element: (
      <MetadataCapabilities currentUrl='https://example.com/a?b=1&c=2' />
    ),
    shown: `${API}?palette&url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1%26c%3D2`,
    copied: `${API}?palette&url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1%26c%3D2`
  },
  {
    name: 'metadata before the visitor picks a URL',
    element: <MetadataCapabilities />,
    shown: `${API}?palette&url=https%3A%2F%2Fstripe.com`,
    copied: `${API}?palette&url=https%3A%2F%2Fstripe.com`
  }
]

describe('API URL bars', () => {
  let page
  let writeText

  beforeEach(() => {
    vi.useFakeTimers()
    writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
  })

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test.each(BARS)(
    '$name shows its URL and copies it',
    async ({ element, shown, copied }) => {
      page = await mountInFakeDom(element)
      expect(page.text()).toContain(shown)

      await page.click(page.byLabel('Copy API URL'))
      expect(writeText.mock.calls).toEqual([[copied]])
      expect(page.byLabel('Copied!')).toBeDefined()
      expect(
        page.all(node => node.attributes.class === 'icon-check')
      ).toHaveLength(1)

      await page.wait(COPIED_MS)
      expect(page.byLabel('Copied!')).toBeUndefined()
      expect(page.byLabel('Copy API URL')).toBeDefined()
    }
  )

  test.each(BARS)(
    '$name lays its URL out to fit its column',
    async ({ element, wraps }) => {
      page = await mountInFakeDom(element)
      const [url] = page.all(
        node =>
          node.attributes['data-style'] && node.textContent.startsWith(API)
      )
      const style = JSON.parse(url.attributes['data-style'])

      expect(style.wordBreak).toBe(wraps ? 'break-all' : undefined)
      expect(style.textOverflow).toBe(wraps ? undefined : 'ellipsis')
    }
  )

  test('only a truncating bar clips and rounds its bottom corners', async () => {
    const truncated = renderStyles(<ApiUrlBar url={API} />).css
    const wrapped = renderStyles(<ApiUrlBar url={API} wrap />).css

    expect(truncated).toContain('border-radius:0 0')
    expect(wrapped).not.toContain('border-radius:0 0')
    page = await mountInFakeDom(<ApiUrlBar url={API} />)
  })

  test('a browser without a clipboard copies through the selection', async () => {
    vi.stubGlobal('navigator', {})
    page = await mountInFakeDom(<PdfCapabilities />)
    page.document.body = page.document.createElement('body')
    page.document.execCommand = vi.fn(() => true)
    const createElement = page.document.createElement
    page.document.createElement = name =>
      Object.assign(createElement(name), { select () {} })

    await page.click(page.byLabel('Copy API URL'))
    expect(page.document.execCommand.mock.calls).toEqual([['copy']])
    expect(page.byLabel('Copied!')).toBeDefined()
  })

  test('a browser that cannot copy at all ignores the click', async () => {
    vi.stubGlobal('navigator', {})
    page = await mountInFakeDom(<PdfCapabilities />)
    const button = page.byLabel('Copy API URL')

    expect(() => page.props(button).onClick()).not.toThrow()
    expect(page.byLabel('Copied!')).toBeUndefined()
  })

  test('a refused copy never claims success', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    page = await mountInFakeDom(<PdfCapabilities />)
    await page.click(page.byLabel('Copy API URL'))
    expect(page.byLabel('Copied!')).toBeUndefined()
  })

  test.each(BARS.filter(({ slid }) => slid))(
    '$name follows the slider',
    async ({ element, slid }) => {
      page = await mountInFakeDom(element)
      const slider = page.byLabel('slider')
      await act(async () => page.props(slider).onChange({ value: 80 }))
      expect(page.text()).toContain(slid)
      await page.click(page.byLabel('Copy API URL'))
      expect(writeText.mock.calls).toEqual([[slid]])
    }
  )

  test('pdf copies the print URL when the slider shows print', async () => {
    page = await mountInFakeDom(<PdfCapabilities />)
    const slider = page.byLabel('slider')
    await act(async () => page.props(slider).onChange({ value: 20 }))
    expect(page.text()).toContain('&mediaType=print')
    await page.click(page.byLabel('Copy API URL'))
    expect(writeText.mock.calls).toEqual([
      [`${API}?pdf&mediaType=print&url=${PRINTING_PAGE}`]
    ])
  })
})
