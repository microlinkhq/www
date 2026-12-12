import { afterEach, expect, test, vi } from 'vitest'

import { copyText, whenCopied } from '../../../src/helpers/copy-text'

const textareaDocument = copied => {
  const body = { appendChild: vi.fn(), removeChild: vi.fn() }
  return {
    body,
    createElement: () => ({
      style: {},
      setAttribute () {},
      focus () {},
      select () {}
    }),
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
