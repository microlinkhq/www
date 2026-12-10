import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { InteractiveExample } from '../../../../../src/components/pages/embed/InteractiveExample'
import { mountInFakeDom } from '../../../../utils/fake-dom'

vi.mock('helpers/copy-text', () => ({
  copyText: (...args) => globalThis.__copyText(...args)
}))
vi.mock('components/patterns/Microlink/Microlink', () => ({
  default: () => null
}))

let page

const copy = () =>
  act(async () =>
    page.props(page.byLabel('Copy to clipboard')).onClick({ target: null })
  )

beforeEach(() => vi.useFakeTimers())

afterEach(async () => {
  await page.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('InteractiveExample copy', () => {
  test('copies the iframe API URL and confirms it', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mountInFakeDom(<InteractiveExample />)
    await copy()
    expect(copyText.mock.calls[0][0]).toMatch(
      /^https:\/\/api\.microlink\.io\?iframe&url=/
    )
    expect(page.byLabel('Copied!')).toBeDefined()
  })

  test('a copy that fails does not claim it copied', async () => {
    vi.stubGlobal('__copyText', async () => false)
    page = await mountInFakeDom(<InteractiveExample />)
    await copy()
    expect(page.byLabel('Copied!')).toBeUndefined()
  })
})
