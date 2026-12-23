import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useRequestTimings } from '../../../../src/components/hook/use-request-timings'
import { mountInFakeDom } from '../../../utils/fake-dom'
import { renderMarkup } from '../../../utils/render-markup'

const FIRST_URL = 'https://first.test'

describe('useRequestTimings', () => {
  let latest
  let page

  const Probe = () => {
    latest = useRequestTimings(FIRST_URL)
    return null
  }
  const report = (ms, url) => act(async () => latest[1](ms, url))

  beforeEach(async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    page = await mountInFakeDom(<Probe />)
  })

  afterEach(async () => {
    await page.unmount()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('serves the same first value in every HTML', () => {
    renderMarkup(<Probe />)
    expect(latest[0]).toEqual({
      timingMs: 14,
      timingUrl: FIRST_URL,
      timingHistory: [{ ms: 14, url: FIRST_URL }]
    })
  })

  test('varies the first value once the page is live', () => {
    expect(latest[0]).toEqual({
      timingMs: 20,
      timingUrl: FIRST_URL,
      timingHistory: [{ ms: 20, url: FIRST_URL }]
    })
  })

  test('keeps the newest timing of each URL first', async () => {
    await report(900, 'https://a.test')
    await report(700, 'https://b.test')
    await report(80, 'https://a.test')
    expect(latest[0]).toEqual({
      timingMs: 80,
      timingUrl: 'https://a.test',
      timingHistory: [
        { ms: 80, url: 'https://a.test' },
        { ms: 700, url: 'https://b.test' },
        { ms: 20, url: FIRST_URL }
      ]
    })
  })

  test('remembers the last 20 URLs', async () => {
    for (let index = 0; index < 25; index++) {
      await report(index, `https://${index}.test`)
    }
    expect(latest[0].timingHistory).toHaveLength(20)
    expect(latest[0].timingHistory.at(-1).url).toBe('https://5.test')
  })
})
