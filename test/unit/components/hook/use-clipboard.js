import React from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { useClipboard } from '../../../../src/components/hook/use-clipboard'
import { deferred } from '../../../utils/tool-page'
import { mountInFakeDom } from '../../../utils/fake-dom'

const TOAST_MS = 1500
const TOAST = 'URL copied'

let page
let toClipboard

const Probe = () => {
  const [ClipboardComponent, copy] = useClipboard()
  toClipboard = copy
  return <ClipboardComponent />
}

const mount = async writeText => {
  vi.stubGlobal('navigator', writeText ? { clipboard: { writeText } } : {})
  page = await mountInFakeDom(<Probe />)
}

const copy = async (text = TOAST) => {
  let copied
  await page.run(async () => {
    copied = await toClipboard({ copy: 'https://example.com', text })
  })
  return copied
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
})

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('shows the toast for a moment once the text is copied', async () => {
  const writeText = vi.fn(async () => {})
  await mount(writeText)
  expect(await copy()).toBe(true)
  expect(writeText).toHaveBeenCalledWith('https://example.com')
  expect(page.text()).toContain(TOAST)
  await page.wait(TOAST_MS)
  expect(page.text()).not.toContain(TOAST)
})

test('shows no toast while the browser still decides', async () => {
  const permission = deferred()
  await mount(() => permission.promise)
  let pending
  await page.run(() => {
    pending = toClipboard({ copy: 'https://example.com', text: TOAST })
  })
  expect(page.text()).not.toContain(TOAST)
  await page.run(async () => {
    permission.resolve()
    await pending
  })
  expect(page.text()).toContain(TOAST)
})

test('shows no toast when the browser refuses the copy', async () => {
  await mount(async () => {
    throw new Error('denied')
  })
  expect(await copy()).toBe(false)
  expect(page.text()).not.toContain(TOAST)
})

test('a browser without a clipboard copies through the selection', async () => {
  await mount()
  page.document.body = page.document.createElement('body')
  page.document.execCommand = vi.fn(() => true)
  const create = page.document.createElement
  page.document.createElement = name =>
    Object.assign(create(name), { select () {} })
  expect(await copy()).toBe(true)
  expect(page.document.execCommand).toHaveBeenCalledWith('copy')
  expect(page.text()).toContain(TOAST)
})

test('a second copy keeps its toast up for the full time', async () => {
  await mount(async () => {})
  await copy('First copied')
  await page.wait(TOAST_MS - 500)
  await copy('Second copied')
  await page.wait(TOAST_MS - 500)
  expect(page.text()).toContain('Second copied')
  await page.wait(500)
  expect(page.text()).not.toContain('Second copied')
})

test('an older copy that finishes last leaves the newer attempt alone', async () => {
  const first = deferred()
  const writeText = vi
    .fn()
    .mockReturnValueOnce(first.promise)
    .mockRejectedValueOnce(new Error('denied'))
  await mount(writeText)
  let older
  await page.run(() => {
    older = toClipboard({ copy: 'first', text: 'First copied' })
  })
  expect(await copy('Second copied')).toBe(false)
  await page.run(async () => {
    first.resolve()
    await older
  })
  expect(await older).toBe(true)
  expect(page.text()).not.toContain('First copied')
})
