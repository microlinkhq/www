import React from 'react'
import { describe, expect, test } from 'vitest'

import FileBar, {
  EDITOR_FILE_PANEL_ID,
  fileTabId,
  isClosableFile,
  keepEditorFocus
} from '../../../../../src/components/pages/editor/chrome'
import Results, {
  resultPanelId,
  resultTabId
} from '../../../../../src/components/pages/editor/results'
import { ENTRY_FILE } from '../../../../../src/components/pages/editor/shared'
import { renderMarkup } from '../../../../utils/render-markup'

const noop = () => {}

const fileBar = (files, activeFile) =>
  renderMarkup(
    <FileBar
      files={files}
      activeFile={activeFile}
      onSelect={noop}
      onAdd={noop}
      onClose={noop}
      onReset={noop}
      onRun={noop}
    />
  )

describe('editor file tabs', () => {
  test('are a labelled tablist holding only the files', () => {
    const html = fileBar({ [ENTRY_FILE]: '', 'util.js': '' }, 'util.js')
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Files"/)
    const tablist = html.match(/role="tablist"[^>]*>(.*?)<\/div>/)[1]
    expect(tablist.match(/role="tab"/g)).toHaveLength(2)
    expect(tablist).not.toContain('aria-label="Add file"')
    expect(tablist).not.toContain('aria-label="Close')
  })

  test('each file tab controls the editor panel', () => {
    const html = fileBar({ [ENTRY_FILE]: '' }, ENTRY_FILE)
    expect(html).toContain(`id="${fileTabId(ENTRY_FILE)}"`)
    expect(html).toContain(`aria-controls="${EDITOR_FILE_PANEL_ID}"`)
  })

  test('mousedown on the file tabs does not move focus into the chrome', () => {
    const event = {
      preventDefault: () => {
        event.called = true
      }
    }
    keepEditorFocus(event)
    expect(event.called).toBe(true)
  })

  test('file tab ids stay a single token when the name has spaces', () => {
    const name = 'my helper.mjs'
    expect(fileTabId(name)).toBe(`editor-file-tab-${encodeURIComponent(name)}`)
    expect(fileTabId(name)).not.toMatch(/\s/)
    expect(fileBar({ [ENTRY_FILE]: '', [name]: '' }, name)).toContain(
      `id="${fileTabId(name)}"`
    )
  })

  test('offers to close the active file only when it can be closed', () => {
    expect(fileBar({ [ENTRY_FILE]: '', 'util.js': '' }, 'util.js')).toContain(
      'aria-label="Close util.js"'
    )
    expect(
      fileBar({ [ENTRY_FILE]: '', 'util.js': '' }, ENTRY_FILE)
    ).not.toContain('aria-label="Close')
  })

  test.each([
    [ENTRY_FILE, [ENTRY_FILE, 'util.js'], false],
    ['util.js', [ENTRY_FILE, 'util.js'], true],
    ['util.js', ['util.js'], false]
  ])('%s in %j is closable: %s', (name, names, expected) => {
    expect(isClosableFile(name, names)).toBe(expected)
  })
})

describe('editor result tabs', () => {
  test('wire each tab to the result panel', () => {
    const html = renderMarkup(<Results status='idle' logs={{}} />)
    expect(html).toMatch(/role="tablist"[^>]*aria-label="Result"/)
    ;['output', 'trace', 'timing', 'logs'].forEach(value => {
      expect(html).toContain(`id="${resultTabId(value)}"`)
      expect(html).toContain(`aria-controls="${resultPanelId(value)}"`)
    })
    expect(html).toMatch(
      new RegExp(
        `role="tabpanel"[^>]*id="${resultPanelId(
          'output'
        )}"[^>]*aria-labelledby="${resultTabId('output')}"`
      )
    )
  })
})
