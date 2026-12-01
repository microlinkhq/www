import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useBatch } from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/use-batch'
import { usePdfBatch } from '../../../../../../../src/components/pages/pdf/tool/bulk/use-pdf-batch'
import { createHeadlessRoot } from '../../../../../../utils/headless-root'

const IDLE = {
  bulkState: 'idle',
  bulkProgress: { current: 0, total: 0, currentUrl: '' },
  bulkResults: [],
  bulkTotalMs: null,
  bulkTotalBytes: null
}

let root
let view

const renderHook = async (useHook, search = '') => {
  const Probe = () => {
    view = useHook()
    return null
  }
  root = createHeadlessRoot({ window: { location: { search } } })
  await act(async () => root.render(createElement(Probe)))
}

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

describe('useBatch', () => {
  beforeEach(() => renderHook(useBatch))

  test('starts idle and empty', () => {
    expect(view).toMatchObject(IDLE)
  })

  test('finishes with totals, then clears them for the next batch', async () => {
    const results = [{ duration: 20, sizeBytes: 5 }, { duration: 10 }]
    await act(async () => {
      view.startBatch(2)
      view.setBulkResults(results)
      view.finishBatch(results)
    })
    expect(view).toMatchObject({
      bulkState: 'done',
      bulkProgress: { current: 0, total: 2, currentUrl: '' },
      bulkResults: results,
      bulkTotalMs: 30,
      bulkTotalBytes: 5
    })

    await act(async () => view.startBatch(3))
    expect(view).toMatchObject({
      ...IDLE,
      bulkState: 'processing',
      bulkProgress: { current: 0, total: 3, currentUrl: '' }
    })
  })

  test('resets to idle', async () => {
    await act(async () => view.startBatch(2))
    await act(async () => view.resetBatch())
    expect(view).toMatchObject(IDLE)
  })

  test('keeps the same actions across renders', async () => {
    const { startBatch, resetBatch, finishBatch } = view
    await act(async () => view.startBatch(2))
    expect(view.startBatch).toBe(startBatch)
    expect(view.resetBatch).toBe(resetBatch)
    expect(view.finishBatch).toBe(finishBatch)
  })
})

describe('usePdfBatch', () => {
  test('shows a rate-limited batch from ?error=rate-limit', async () => {
    await renderHook(usePdfBatch, '?error=rate-limit')
    expect(view.bulkState).toBe('done')
    expect(view.bulkTotalMs).toBe(380)
    expect(view.bulkResults.map(({ error }) => error.code)).toEqual([
      'ERATE',
      'ERATE',
      'ERATE'
    ])
  })

  test('stays idle without it', async () => {
    await renderHook(usePdfBatch)
    expect(view).toMatchObject(IDLE)
  })
})
