import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { Hero as MarkdownHero } from '../../../../src/components/pages/markdown/hero'
import { Hero as MetadataHero } from '../../../../src/components/pages/metadata/hero'
import { PdfBrowser } from '../../../../src/components/pages/pdf/hero/pdf-browser'
import { Hero as ScreenshotHero } from '../../../../src/components/pages/screenshot/hero'
import ScreenshotDemo from '../../../../src/components/pages/screenshot/lang/screenshot-demo'
import { LoadingOverlay } from '../../../../src/components/pages/screenshot/loading-overlay'
import { stubApiRequests } from '../../../utils/api-requests'
import { browserTab } from '../../../utils/browser-tabs'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { renderStyles } from '../../../utils/render-styles'
import theme from '../../../../src/theme'

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/CodeEditor/CodeEditor', () => ({
  Code: ({ children }) => <pre>{children}</pre>
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))
vi.mock('components/patterns/SignupLink', () => ({ SignupLink: () => null }))
vi.mock('components/elements/PdfViewer/PdfViewer', () => ({
  default: () => null
}))

const HEROES = [
  ['screenshot hero', ScreenshotHero],
  ['screenshot demo', ScreenshotDemo],
  ['pdf hero', PdfBrowser],
  ['metadata hero', MetadataHero],
  ['markdown hero', MarkdownHero]
]

describe('product hero response details', () => {
  let page
  let requests
  let writeText

  beforeEach(() => {
    writeText = vi.fn(() => Promise.resolve())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    vi.useFakeTimers()
    requests = stubApiRequests()
  })

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test.each(HEROES)(
    'the %s shows the headers and the body of its answer',
    async (_, Hero) => {
      page = await mountInFakeDom(<Hero />, {
        window: { matchMedia: () => ({ matches: false }) }
      })
      await page.click(browserTab(page, 'Headers'))
      await act(async () =>
        requests[0].succeed({ title: 'Answered body', markdown: '# Answered' })
      )
      expect(page.text()).toContain('x-cache-status')

      await page.click(browserTab(page, 'JSON'))
      expect(page.text()).toContain('"title": "Answered body"')
      await page.click(page.byLabel('Copy data'))
      expect(writeText.mock.lastCall[0]).toContain('"title": "Answered body"')
      expect(requests).toHaveLength(1)
    }
  )
})

describe('answers that expose no headers', () => {
  let page

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test.each(HEROES)(
    'the %s asks again when the headers are opened',
    async (_, Hero) => {
      const requests = stubApiRequests()
      page = await mountInFakeDom(<Hero />, {
        window: { matchMedia: () => ({ matches: false }) }
      })
      await page.click(browserTab(page, 'Headers'))
      await act(async () =>
        requests[0].succeedWithoutHeaders({ markdown: '# Answered' })
      )
      await page.click(browserTab(page, 'Rendered'))
      await page.click(browserTab(page, 'Headers'))

      expect(requests).toHaveLength(2)
    }
  )
})

describe('screenshot answers without a body', () => {
  let page

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test.each(HEROES.slice(0, 2))(
    'the %s reports the error and still lists the headers',
    async (_, Hero) => {
      const requests = stubApiRequests()
      page = await mountInFakeDom(<Hero />, {
        window: { matchMedia: () => ({ matches: false }) }
      })
      await page.click(browserTab(page, 'Headers'))
      await act(async () => requests[0].succeedWithoutBody())

      expect(page.all(node => node.attributes.role === 'dialog')).toHaveLength(
        1
      )
      expect(page.text()).toContain('x-cache-status')
    }
  )
})

describe('screenshot loading overlay', () => {
  test('dims what is under it only when asked', () => {
    expect(renderStyles(<LoadingOverlay dim />).css).toContain(
      `background:${theme.colors.black60}`
    )
    expect(renderStyles(<LoadingOverlay />).css).toContain(
      'background:transparent'
    )
  })
})
