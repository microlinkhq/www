import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { PdfBrowser } from '../../../../../../src/components/pages/pdf/hero/pdf-browser'
import { SCALED_URLS } from '../../../../../../src/components/pages/pdf/hero/history'
import { stubApiRequests } from '../../../../../utils/api-requests'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { browserTab, openedRequest } from '../../../../../utils/browser-tabs'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: ({ src, onError }) => (
    <button aria-label={`Fail ${src}`} onClick={() => onError?.()} />
  )
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: ({ activeTab, headers, snippets }) =>
    activeTab !== 'browser' && headers
      ? `Response details ${snippets?.JavaScript}`
      : null
}))

const BLUR_MS = 200
const [SCALED_URL] = SCALED_URLS

let requests
let page

const input = () => page.byLabel('Browser address bar')
const dialogs = () => page.all(node => node.attributes.role === 'dialog')

const enter = async url => {
  await page.focus(input())
  await page.type(input(), url.replace('https://', ''))
  await page.press(input(), 'Enter')
  await page.wait(BLUR_MS)
}

beforeEach(async () => {
  vi.useFakeTimers()
  requests = stubApiRequests()
  page = await mountInFakeDom(<PdfBrowser />, {
    window: { matchMedia: () => ({ matches: false }) }
  })
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('PdfBrowser', () => {
  test('the globe opens the same scaled query the request sends', async () => {
    await enter(SCALED_URL)
    expect(requests.at(-1).scale).toBe('1.2')
    expect(await openedRequest(page)).toBe(
      `https://api.microlink.io?url=${encodeURIComponent(
        SCALED_URL
      )}&pdf.scale=1.2`
    )
  })

  test('the snippet carries the scale the request sends', async () => {
    await enter(SCALED_URL)
    await act(async () =>
      requests[0].succeed({ pdf: { url: 'https://example.com/a.pdf' } })
    )
    await page.click(browserTab(page, 'Headers'))
    expect(page.text()).toContain('microlink.pdf(')
    expect(page.text()).toContain('scale: 1.2')
    expect(page.byLabel('Copy headers')).toBeDefined()
  })

  test('a PDF the viewer cannot open clears the generating overlay', async () => {
    const asset = 'https://example.com/broken.pdf'
    await enter('https://example.com')
    await act(async () => requests[0].succeed({ pdf: { url: asset } }))
    expect(page.byLabel('Generating PDF…')).toBeTruthy()
    await page.click(page.byLabel(`Fail ${asset}`))
    expect(
      page.all(node => node.attributes['aria-label'] === 'Generating PDF…')
    ).toEqual([])
  })

  test('a 200 without a JSON body is not reported as a network error', async () => {
    await enter('https://example.com')
    await act(async () => requests[0].succeedWithoutBody())
    expect(dialogs()).toEqual([])
    await page.click(browserTab(page, 'Headers'))
    expect(requests).toHaveLength(2)
  })
})
