import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { ResultArea } from '../../../../../../src/components/pages/embed-url/tool/result-area'
import { DEFAULT_CONFIG } from '../../../../../../src/helpers/link-card'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const embedOf = text => ({
  iframe: {
    html: `<blockquote>${text}</blockquote>`,
    scripts: [{ src: 'https://widget.example/embed.js' }]
  }
})

let page

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

const mountResult = async data => {
  const listeners = new Set()
  const writeText = vi.fn(async () => {})
  const contentWindow = {}
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  const resultOf = data => (
    <ResultArea data={data} config={DEFAULT_CONFIG} provider='x' />
  )
  page = await mountInFakeDom(resultOf(data), {
    window: {
      addEventListener: (type, listener) =>
        type === 'message' && listeners.add(listener),
      removeEventListener: (type, listener) => listeners.delete(listener)
    },
    enhance: node => {
      if (node.nodeName === 'IFRAME') node.contentWindow = contentWindow
    }
  })
  return {
    measure: height =>
      page.run(() =>
        listeners.forEach(listener =>
          listener({
            source: contentWindow,
            data: { type: 'microlink-embed-resize', height }
          })
        )
      ),
    show: next => page.rerender(resultOf(next)),
    copiedHeight: async () => {
      await page.click(
        page.byLabel('Copy embed code to clipboard') ??
          page.byLabel('Copied to clipboard')
      )
      return writeText.mock.lastCall[0].match(/ height="(\d+)"/)[1]
    }
  }
}

test('copies the height the preview measured', async () => {
  const { measure, copiedHeight } = await mountResult(embedOf('A post'))
  expect(await copiedHeight()).toBe('480')
  await measure(730.4)
  expect(await copiedHeight()).toBe('731')
})

test('keeps the height when the same embed arrives again', async () => {
  const { measure, show, copiedHeight } = await mountResult(embedOf('A post'))
  await measure(731)
  await show(embedOf('A post'))
  expect(await copiedHeight()).toBe('731')
})

test('does not copy the height of the previous embed', async () => {
  const { measure, show, copiedHeight } = await mountResult(embedOf('A post'))
  await measure(731)
  await show(embedOf('Another post'))
  expect(await copiedHeight()).toBe('480')
})
