import { afterEach, expect, test, vi } from 'vitest'

import { copyText, whenCopied } from '../../../src/helpers/copy-text'

const textareaDocument = copied => {
  const previous = { focus: vi.fn() }
  const textarea = {
    style: {},
    attributes: {},
    setAttribute (name, value) {
      this.attributes[name] = value
    },
    focus: vi.fn(),
    select () {}
  }
  const body = { appendChild: vi.fn(), removeChild: vi.fn() }
  return {
    body,
    activeElement: previous,
    previous,
    textarea,
    createElement: () => textarea,
    execCommand: vi.fn(() => copied)
  }
}

afterEach(() => vi.unstubAllGlobals())

test('copies through the clipboard API when it is there', async () => {
  const writeText = vi.fn(async () => {})
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  expect(await copyText('hello')).toBe(true)
  expect(writeText).toHaveBeenCalledWith('hello')
})

test('falls back to a textarea when the clipboard API rejects', async () => {
  vi.stubGlobal('navigator', {
    clipboard: { writeText: async () => Promise.reject(new Error('denied')) }
  })
  const document = textareaDocument(true)
  vi.stubGlobal('document', document)
  expect(await copyText('hello')).toBe(true)
  expect(document.execCommand).toHaveBeenCalledWith('copy')
  expect(document.body.removeChild).toHaveBeenCalled()
  expect(document.textarea.attributes['data-copy-fallback']).toBe('')
  expect(document.previous.focus).toHaveBeenCalled()
})

test('a missing focus target still reports the copy', async () => {
  vi.stubGlobal('navigator', {
    clipboard: { writeText: async () => Promise.reject(new Error('denied')) }
  })
  const document = textareaDocument(true)
  document.activeElement = null
  vi.stubGlobal('document', document)
  expect(await copyText('hello')).toBe(true)
})

test('a focus target without focus still reports the copy', async () => {
  vi.stubGlobal('navigator', {
    clipboard: { writeText: async () => Promise.reject(new Error('denied')) }
  })
  const document = textareaDocument(true)
  document.activeElement = {}
  vi.stubGlobal('document', document)
  expect(await copyText('hello')).toBe(true)
})

test('reports failure when nothing can copy', async () => {
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('document', textareaDocument(false))
  expect(await copyText('hello')).toBe(false)
})

test('whenCopied runs the action after a successful copy', async () => {
  vi.stubGlobal('navigator', { clipboard: { writeText: async () => {} } })
  const onCopied = vi.fn()
  await whenCopied('hello', onCopied)
  expect(onCopied).toHaveBeenCalledOnce()
})

test('whenCopied skips the action when copying fails', async () => {
  vi.stubGlobal('navigator', {})
  vi.stubGlobal('document', textareaDocument(false))
  const onCopied = vi.fn()
  await whenCopied('hello', onCopied)
  expect(onCopied).not.toHaveBeenCalled()
})
