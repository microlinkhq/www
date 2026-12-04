import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { afterEach, describe, expect, test, vi } from 'vitest'

import themeSpec from '../../../../../../src/theme'
import {
  adoptPlainCaret,
  recordedCaret,
  restoreCaretAfterMonaco,
  applyMonacoHandoff,
  showMonacoEditor,
  canReplaceHtml,
  focusOnInputError,
  generateOnShortcut,
  hasFinePointer,
  HTML_ERROR_ID,
  wantsMonacoEditor,
  selectTemplate,
  SourcePane
} from '../../../../../../src/components/pages/html-to-image/tool/source-pane'

const FINE_POINTER = '(pointer: fine)'

const renderPane = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme: themeSpec },
      createElement(SourcePane, {
        html: '<h1>Hi</h1>',
        template: 'open-graph',
        inputError: '',
        isLoading: false,
        changeHtml: () => {},
        pickTemplate: () => {},
        generate: () => {},
        ...props
      })
    )
  )

const button = (markup, label) =>
  markup.match(new RegExp(`<button[^>]*>[\\s\\S]*?${label}<\\/button>`))

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('hasFinePointer', () => {
  test('is false when the browser has no matchMedia', () => {
    vi.stubGlobal('matchMedia', undefined)
    expect(hasFinePointer()).toBe(false)
  })

  test('follows the fine pointer query', () => {
    const matchMedia = vi.fn(query => ({ matches: query === FINE_POINTER }))
    vi.stubGlobal('matchMedia', matchMedia)
    expect(hasFinePointer()).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith(FINE_POINTER)
    matchMedia.mockReturnValue({ matches: false })
    expect(hasFinePointer()).toBe(false)
  })

  test('the code editor waits until the client has mounted', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(wantsMonacoEditor(false)).toBe(false)
    expect(wantsMonacoEditor(true)).toBe(true)
  })
})

describe('generateOnShortcut', () => {
  const run = (submit, extra) => {
    const event = {
      metaKey: false,
      ctrlKey: false,
      key: 'Enter',
      preventDefault: vi.fn(),
      ...extra
    }
    generateOnShortcut(submit)(event)
    return event
  }

  test('meta or ctrl with Enter generates', () => {
    const submit = vi.fn()
    const meta = run(submit, { metaKey: true })
    const ctrl = run(submit, { ctrlKey: true })
    expect(meta.preventDefault).toHaveBeenCalledOnce()
    expect(ctrl.preventDefault).toHaveBeenCalledOnce()
    expect(submit).toHaveBeenCalledTimes(2)
  })

  test('Enter alone or a modified other key does nothing', () => {
    const submit = vi.fn()
    const plain = run(submit, {})
    const other = run(submit, { metaKey: true, key: 's' })
    expect(plain.preventDefault).not.toHaveBeenCalled()
    expect(other.preventDefault).not.toHaveBeenCalled()
    expect(submit).not.toHaveBeenCalled()
  })
})

describe('canReplaceHtml', () => {
  test('keeps an untouched template without asking', () => {
    const confirm = vi.fn()
    vi.stubGlobal('confirm', confirm)
    expect(canReplaceHtml('quote')).toBe(true)
    expect(confirm).not.toHaveBeenCalled()
  })

  test('asks before replacing HTML the user edited', () => {
    const confirm = vi.fn(() => false)
    vi.stubGlobal('confirm', confirm)
    expect(canReplaceHtml(null)).toBe(false)
    confirm.mockReturnValue(true)
    expect(canReplaceHtml(null)).toBe(true)
    expect(confirm).toHaveBeenCalledTimes(2)
  })
})

describe('selectTemplate', () => {
  test('loads the picked template when the current one is untouched', () => {
    const onPick = vi.fn()
    vi.stubGlobal('confirm', () => {
      throw new Error('should not ask')
    })
    selectTemplate('quote', 'receipt', onPick)
    expect(onPick).toHaveBeenCalledWith('receipt')
  })

  test('leaves edited HTML in place when the user cancels', () => {
    const onPick = vi.fn()
    vi.stubGlobal('confirm', () => false)
    selectTemplate(null, 'receipt', onPick)
    expect(onPick).not.toHaveBeenCalled()
  })
})

describe('recordedCaret', () => {
  test('keeps a caret of zero when the plain editor is focused', () => {
    const plain = { selectionStart: 0 }
    expect(recordedCaret(plain, plain)).toBe(0)
  })

  test('returns nothing when the plain editor is missing or blurred', () => {
    expect(recordedCaret(null, null)).toBeNull()
    expect(recordedCaret({ selectionStart: 4 }, null)).toBeNull()
  })
})

describe('restoreCaretAfterMonaco', () => {
  const editorFor = () => ({
    setPosition: vi.fn(),
    focus: vi.fn(),
    getModel: () => ({
      getPositionAt: offset => ({ lineNumber: 1, column: offset + 1 })
    })
  })

  test('restores a recorded caret, including the start of the file', () => {
    const editor = editorFor()
    restoreCaretAfterMonaco(editor, 0)
    expect(editor.setPosition).toHaveBeenCalledWith({
      lineNumber: 1,
      column: 1
    })
    expect(editor.focus).toHaveBeenCalledOnce()
  })

  test('does nothing without an editor or a recorded caret', () => {
    const editor = editorFor()
    restoreCaretAfterMonaco(null, 4)
    restoreCaretAfterMonaco(editor, null)
    expect(editor.focus).not.toHaveBeenCalled()
  })
})

describe('applyMonacoHandoff', () => {
  const editorFor = () => ({
    setPosition: vi.fn(),
    focus: vi.fn(),
    getModel: () => ({
      getPositionAt: offset => ({ lineNumber: 1, column: offset + 1 })
    })
  })

  test('waits until Monaco is visible, then restores and clears the handoff', () => {
    const editor = editorFor()
    expect(applyMonacoHandoff(false, editor, 4)).toBe(4)
    expect(editor.focus).not.toHaveBeenCalled()
    expect(applyMonacoHandoff(true, editor, 4)).toBeNull()
    expect(editor.focus).toHaveBeenCalledOnce()
  })
})

describe('showMonacoEditor', () => {
  test('keeps Monaco after it is ready, and waits for it on a fine pointer', () => {
    expect(showMonacoEditor(false, true)).toBe(true)
    expect(showMonacoEditor(true, false)).toBe(true)
    expect(showMonacoEditor(false, false)).toBe(false)
  })
})

describe('adoptPlainCaret', () => {
  const editorFor = () => ({
    setPosition: vi.fn(),
    focus: vi.fn(),
    getModel: () => ({
      getPositionAt: offset => ({ lineNumber: 1, column: offset + 1 })
    })
  })

  test('moves the caret when the plain editor still has focus', () => {
    const plain = { selectionStart: 4 }
    const editor = editorFor()
    adoptPlainCaret(editor, plain, plain)
    expect(editor.setPosition).toHaveBeenCalledWith({
      lineNumber: 1,
      column: 5
    })
    expect(editor.focus).toHaveBeenCalledOnce()
  })

  test('leaves Monaco alone when the plain editor is missing or blurred', () => {
    const editor = editorFor()
    adoptPlainCaret(editor, null, null)
    adoptPlainCaret(editor, { selectionStart: 1 }, null)
    expect(editor.focus).not.toHaveBeenCalled()
  })
})

describe('focusOnInputError', () => {
  test('focuses the editor only when the field has an error', () => {
    const focus = vi.fn()
    focusOnInputError('', focus)
    expect(focus).not.toHaveBeenCalled()
    focusOnInputError('Paste some HTML to turn into an image.', focus)
    expect(focus).toHaveBeenCalledOnce()
  })
})

describe('SourcePane', () => {
  test('the idle editor shows the plain shortcut and an enabled generate button', () => {
    const markup = renderPane()
    const generate = button(markup, 'Generate')
    expect(generate).not.toBeNull()
    expect(generate[0]).not.toMatch(/\sdisabled/)
    expect(markup).toContain('⌘/Ctrl + Enter to generate')
    expect(markup).not.toContain('Ctrl + M')
    expect(markup).toContain('aria-invalid="false"')
  })

  test('generating disables the button and names the busy state', () => {
    const markup = renderPane({ isLoading: true })
    const generate = button(markup, 'Generating…')
    expect(generate).not.toBeNull()
    expect(generate[0]).toMatch(/\sdisabled/)
    expect(generate[0]).toContain('aria-busy="true"')
  })

  test('an empty field points the error at the editor', () => {
    const markup = renderPane({
      inputError: 'Paste some HTML to turn into an image.'
    })
    expect(markup).toContain(`id="${HTML_ERROR_ID}"`)
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain(`aria-describedby="${HTML_ERROR_ID}"`)
    expect(markup).not.toContain('⌘/Ctrl + Enter')
  })
})
