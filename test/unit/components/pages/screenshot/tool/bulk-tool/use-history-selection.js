import { act, createElement, useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useHistorySelection } from '../../../../../../../src/components/pages/screenshot/tool/bulk-tool/use-history-selection'
import { createHeadlessRoot } from '../../../../../../utils/headless-root'

describe('useHistorySelection', () => {
  let root
  let view

  const Probe = ({ initial }) => {
    const [history, setHistory] = useState(initial)
    view = { history, ...useHistorySelection(history, setHistory) }
    return null
  }

  const render = initial =>
    act(async () => root.render(createElement(Probe, { initial })))

  beforeEach(() => {
    root = createHeadlessRoot()
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
  })

  test('selects, deselects, and clears a deleted entry', async () => {
    await render([{ id: 'a' }, { id: 'b' }])
    await act(async () => view.handleSelectAll())
    expect(view.selectedIds).toEqual(['a', 'b'])

    await act(async () => view.handleToggleSelect('a'))
    expect(view.selectedIds).toEqual(['b'])
    await act(async () => view.handleToggleSelect('a'))
    expect(view.selectedIds).toEqual(['b', 'a'])

    await act(async () => view.setActiveHistoryId('b'))
    await act(async () => view.handleHistoryDelete('a'))
    expect(view.activeHistoryId).toBe('b')
    await act(async () => view.handleHistoryDelete('b'))
    expect(view).toMatchObject({
      history: [],
      activeHistoryId: null,
      selectedIds: []
    })

    await act(async () => view.setSelectedIds(['c']))
    await act(async () => view.handleDeselectAll())
    expect(view.selectedIds).toEqual([])
  })

  test('treats a broken history as empty', async () => {
    await render({ broken: true })
    await act(async () => view.handleSelectAll())
    expect(view.selectedIds).toEqual([])
    await act(async () => view.handleHistoryDelete('a'))
    expect(view.history).toEqual([])
  })
})
