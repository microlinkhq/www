import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import BuilderPage from '../../../../src/pages/integrations/builder'
import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('components/pages/builder', () => ({ Builder: () => null }))

const COPY = 'Copy prompt to clipboard'
const COPIED = 'Prompt copied'

let page

const copyWith = async writeText => {
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  page = await mountInFakeDom(<BuilderPage />)
  await page.click(page.byLabel(COPY))
}

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

test('confirms the prompt it copied', async () => {
  await copyWith(async () => {})
  expect(page.byLabel(COPIED)).toBeDefined()
})

test('confirms nothing when the browser refuses the copy', async () => {
  await copyWith(async () => {
    throw new Error('denied')
  })
  expect(page.byLabel(COPIED)).toBeUndefined()
  expect(page.byLabel(COPY)).toBeDefined()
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
