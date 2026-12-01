import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useHistoryPreview } from '../../../../../../../src/components/pages/screenshot/tool/bulk/use-history-preview'
import { createHeadlessRoot } from '../../../../../../utils/headless-root'

const ENTRY = {
  id: 'a',
  screenshot: { url: 'https://cdn.example.com/a.png' },
  settings: {
    url: 'https://example.com',
    customWidth: '390',
    customHeight: '844'
  },
  nerdStats: { time: 1 },
  mqlQuery: 'query',
  responseData: '{}'
}

describe('useHistoryPreview', () => {
  let root
  let view

  const Probe = () => {
    view = useHistoryPreview()
    return null
  }

  beforeEach(async () => {
    root = createHeadlessRoot()
    await act(async () => root.render(createElement(Probe)))
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('opens a saved screenshot with its size, code and stats', async () => {
    await act(async () => view.openPreview(ENTRY))
    expect(view).toMatchObject({
      previewData: { screenshot: ENTRY.screenshot },
      previewUrl: 'https://example.com',
      previewViewport: { width: 390, height: 844 },
      previewNerdStats: { time: 1 },
      previewMqlQuery: 'query',
      previewResponseData: '{}'
    })
  })

  test('opens an entry saved without a size, code or stats', async () => {
    await act(async () => view.openPreview(ENTRY))
    const { screenshot } = ENTRY
    const settings = { url: 'https://example.org' }
    await act(async () => view.openPreview({ screenshot, settings }))
    expect(view).toMatchObject({
      previewUrl: 'https://example.org',
      previewViewport: { width: 1920, height: 1080 },
      previewNerdStats: null,
      previewMqlQuery: null,
      previewResponseData: null
    })
  })

  test('clears the preview but keeps the stats panel as it was', async () => {
    await act(async () => view.openPreview(ENTRY))
    await act(async () => view.setShowNerdStats(true))
    await act(async () => view.clearPreview())
    expect(view).toMatchObject({
      previewData: null,
      previewNerdStats: null,
      previewMqlQuery: null,
      previewResponseData: null,
      showNerdStats: true
    })
  })
})
