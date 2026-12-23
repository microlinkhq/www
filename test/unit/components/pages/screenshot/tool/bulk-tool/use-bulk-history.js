import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useBulkHistory } from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/use-bulk-history'
import { createHeadlessRoot } from '../../../../../../utils/headless-root'
import { storage } from '../../../../../../utils/tool-page'

vi.mock('components/hook/use-local-storage', async importOriginal => {
  const { importLocalStorageHook } = await import(
    '../../../../../../utils/tool-page'
  )
  return importLocalStorageHook(importOriginal)
})
vi.mock('helpers/is-ssr', () => ({
  get isSSR () {
    return typeof window === 'undefined'
  }
}))

const KEY = 'history/test'

describe('useBulkHistory', () => {
  let root
  let view

  const Probe = () => {
    view = useBulkHistory(KEY)
    return null
  }
  const mount = async stored => {
    storage.setItem(KEY, JSON.stringify(stored))
    await act(async () => root.render(createElement(Probe)))
  }

  beforeEach(() => {
    storage.clear()
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('selects, deselects, and clears a deleted entry', async () => {
    const createdAt = Date.now()
    await mount([
      { id: 'a', createdAt },
      { id: 'b', createdAt }
    ])
    await act(async () => view.selectAll())
    expect(view.selectedIds).toEqual(['a', 'b'])

    await act(async () => view.toggleSelected('a'))
    expect(view.selectedIds).toEqual(['b'])
    await act(async () => view.toggleSelected('a'))
    expect(view.selectedIds).toEqual(['b', 'a'])

    await act(async () => view.setActiveId('b'))
    await act(async () => view.removeEntries(['a']))
    expect(view).toMatchObject({ activeId: 'b', selectedIds: ['b'] })
    await act(async () => view.removeEntries(['b']))
    expect(view).toMatchObject({ entries: [], activeId: null, selectedIds: [] })
    expect(storage.read(KEY)).toEqual([])
  })

  test('treats a broken history as empty', async () => {
    await mount({ broken: true })
    expect(view.entries).toEqual([])
    await act(async () => view.selectAll())
    expect(view.selectedIds).toEqual([])
    await act(async () => view.addEntry({ id: 'a' }))
    expect(storage.read(KEY)).toEqual([{ id: 'a' }])
  })
})
