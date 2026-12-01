import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useMarkdownEditor } from '../../../../../../src/components/pages/markdown/tool/use-markdown-editor'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

describe('useMarkdownEditor', () => {
  let root
  let editor
  let persistEdits

  const Probe = ({ markdown }) => {
    editor = useMarkdownEditor({ markdown, persistEdits })
    return null
  }

  const render = markdown =>
    act(async () => root.render(createElement(Probe, { markdown })))
  const run = (name, ...args) => act(async () => editor[name](...args))
  const edit = async markdown => {
    await run('handleToggleEdit')
    await run('handleEditChange', markdown)
  }

  beforeEach(async () => {
    vi.useFakeTimers()
    persistEdits = vi.fn()
    root = createHeadlessRoot()
    await render('# Original')
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('starts from the latest markdown and stops at once when unchanged', async () => {
    await render('# Latest')
    await run('handleToggleEdit')
    expect(editor).toMatchObject({
      isEditing: true,
      editedMarkdown: '# Latest'
    })
    await run('handleToggleEdit')
    expect(editor).toMatchObject({ isEditing: false, showUnsavedModal: false })
  })

  test('runs an action at once when there are no unsaved edits', async () => {
    const action = vi.fn()
    await run('runOrConfirm', action)
    await run('handleToggleEdit')
    await run('runOrConfirm', action)
    expect(action).toHaveBeenCalledTimes(2)
    expect(editor.showUnsavedModal).toBe(false)
  })

  test('saves the edits before it runs the waiting action', async () => {
    const action = vi.fn()
    await edit('# Edited')
    await run('runOrConfirm', action)
    expect(editor.showUnsavedModal).toBe(true)
    expect(action).not.toHaveBeenCalled()

    await run('handleModalSave')
    expect(persistEdits).toHaveBeenCalledExactlyOnceWith('# Edited')
    expect(action).toHaveBeenCalledOnce()
    expect(persistEdits).toHaveBeenCalledBefore(action)
    expect(editor).toMatchObject({ isEditing: false, showUnsavedModal: false })
  })

  test('discards the edits and runs the waiting action', async () => {
    const action = vi.fn()
    await edit('# Edited')
    await run('runOrConfirm', action)
    await run('handleModalDiscard')
    expect(persistEdits).not.toHaveBeenCalled()
    expect(action).toHaveBeenCalledOnce()
    expect(editor).toMatchObject({ isEditing: false, showUnsavedModal: false })
  })

  test('forgets the waiting action when the dialog closes', async () => {
    const action = vi.fn()
    await edit('# Edited')
    await run('runOrConfirm', action)
    await run('handleModalClose')
    expect(editor).toMatchObject({
      isEditing: true,
      editedMarkdown: '# Edited',
      showUnsavedModal: false
    })

    await run('handleToggleEdit')
    expect(editor.showUnsavedModal).toBe(true)
    await run('handleModalDiscard')
    expect(action).not.toHaveBeenCalled()
  })

  test('shows the saved state for 1.5 seconds or until the next edit', async () => {
    await edit('# Edited')
    await run('handleSave')
    expect(persistEdits).toHaveBeenCalledExactlyOnceWith('# Edited')
    expect(editor).toMatchObject({ isEditing: true, saveState: 'saved' })

    await act(async () => vi.advanceTimersByTimeAsync(1499))
    expect(editor.saveState).toBe('saved')
    await act(async () => vi.advanceTimersByTimeAsync(1))
    expect(editor.saveState).toBe(null)

    await run('handleSave')
    await run('handleEditChange', '# Again')
    expect(editor.saveState).toBe(null)
  })
})
