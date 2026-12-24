import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { HtmlPane } from '../../../../../../src/components/pages/embed-url/tool/html-pane'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { deferred } from '../../../../../utils/tool-page'

vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

const COPY = 'Copy embed code to clipboard'
const COPIED = 'Copied to clipboard'

let page

const copyWith = async writeText => {
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  page = await mountInFakeDom(<HtmlPane html='<b>Card</b>' provider='x' />)
  await page.click(page.byLabel(COPY))
}

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('confirms the embed code it copied', async () => {
  const writeText = vi.fn(async () => {})
  await copyWith(writeText)
  expect(writeText).toHaveBeenCalledWith('<b>Card</b>')
  expect(page.byLabel(COPIED)).toBeDefined()
})

test('confirms nothing when the browser refuses the copy', async () => {
  await copyWith(async () => {
    throw new Error('denied')
  })
  expect(page.byLabel(COPIED)).toBeUndefined()
  expect(page.byLabel(COPY)).toBeDefined()
})

test('a second copy keeps its confirmation for the full time', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  await copyWith(async () => {})
  await page.wait(1000)
  await page.click(page.byLabel(COPIED))
  await page.wait(1000)
  expect(page.byLabel(COPIED)).toBeDefined()
  await page.wait(500)
  expect(page.byLabel(COPIED)).toBeUndefined()
})

test('a refused second copy drops the earlier confirmation', async () => {
  const writeText = vi
    .fn()
    .mockResolvedValueOnce()
    .mockRejectedValue(new Error('denied'))
  await copyWith(writeText)
  await page.click(page.byLabel(COPIED))
  expect(page.byLabel(COPIED)).toBeUndefined()
})

test('an older copy that fails late keeps the newer confirmation', async () => {
  const first = deferred()
  const writeText = vi
    .fn()
    .mockReturnValueOnce(first.promise)
    .mockResolvedValue()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  page = await mountInFakeDom(<HtmlPane html='<b>Card</b>' provider='x' />)
  const click = () =>
    page.run(() => {
      page.props(page.byLabel(COPY) ?? page.byLabel(COPIED)).onClick()
    })
  await click()
  await click()
  await page.run(async () => first.reject(new Error('denied')))
  expect(page.byLabel(COPIED)).toBeDefined()
})
