import React from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from '../../../../../../src/helpers/gtag'
import {
  COPY_URL_EVENT,
  DOWNLOAD_EVENT,
  FORMAT_OPTIONS
} from '../../../../../../src/components/pages/html-to-image/shared'
import { ImageUrlPanel } from '../../../../../../src/components/pages/html-to-image/tool/image-url-panel'
import { OutputPane } from '../../../../../../src/components/pages/html-to-image/tool/output-pane'
import { mountToolPage } from '../../../../../utils/tool-page'

const toClipboard = vi.hoisted(() => vi.fn())

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, toClipboard]
}))
vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({ default: () => null })
)

const IMAGE_URL = 'https://api.microlink.io/?url=https%3A%2F%2Fexample.com'

const renderedPane = format => () =>
  (
    <OutputPane
      html='<h1>Hello</h1>'
      options={{ format, width: 1200, height: 630, scale: 2 }}
      image={{
        src: `data:image/${format};base64,AAA`,
        format,
        width: 2400,
        height: 1260
      }}
    />
  )

const UrlPanel = () => (
  <ImageUrlPanel html='<h1>Hello</h1>' values={{}} url={IMAGE_URL} />
)

beforeEach(() => {
  trackEvent.mockClear()
  toClipboard.mockClear()
})

describe('html to image events', () => {
  test.each(FORMAT_OPTIONS.map(({ value }) => value))(
    'saving a %s image counts one download with its format',
    async format => {
      const page = await mountToolPage(renderedPane(format))
      const link = page.all(node => node.nodeName === 'A')[0]

      await page.fire(link, 'onClick')

      expect(trackEvent.mock.calls).toEqual([[DOWNLOAD_EVENT, { format }]])
    }
  )

  test('copying the image URL counts one copy and still copies it', async () => {
    const page = await mountToolPage(UrlPanel)

    await page.fire(page.button('Copy URL'), 'onClick')

    expect(trackEvent.mock.calls).toEqual([[COPY_URL_EVENT]])
    expect(toClipboard).toHaveBeenCalledWith(
      expect.objectContaining({ copy: IMAGE_URL })
    )
  })
})
