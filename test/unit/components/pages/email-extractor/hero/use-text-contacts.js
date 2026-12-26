import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import {
  READER_FAILED,
  useTextContacts
} from '../../../../../../src/components/pages/email-extractor/hero/use-text-contacts'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/read-contacts', () => ({
  readContacts: (...args) => globalThis.__readContacts(...args)
}))

const FOUND = { emails: ['a@example.com'], phones: [] }

let root
let view

const Probe = () => {
  view = useTextContacts()
  return null
}

const read = text => act(async () => view.read(text, []))

beforeEach(async () => {
  vi.stubGlobal(
    '__readContacts',
    vi.fn(() => FOUND)
  )
  root = createHeadlessRoot({ window: {} })
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

test('a reader that fails replaces the result until the next read', async () => {
  await read('a@example.com')
  expect(view.result.emails).toEqual(FOUND.emails)
  globalThis.__readContacts.mockImplementationOnce(() => {
    throw new Error('offline')
  })
  await read('a@example.com')
  expect(view.result).toBeNull()
  expect(view.error).toEqual({ message: READER_FAILED })
  expect(view.isLoading).toBe(false)
  await read('a@example.com')
  expect(view.error).toBeNull()
  expect(view.result.emails).toEqual(FOUND.emails)
})

test('an older read that fails does not hide a newer result', async () => {
  globalThis.__readContacts.mockImplementation(text => {
    if (text === 'older') throw new Error('offline')
    return FOUND
  })
  await act(async () => {
    view.read('older', [])
    view.read('newer', [])
  })
  expect(view.error).toBeNull()
  expect(view.result.emails).toEqual(FOUND.emails)
})

test('typing clears the message about an empty text', async () => {
  await read(' ')
  expect(view.inputError).not.toBe('')
  await act(async () => view.handleChange({ target: { value: 'a' } }))
  expect(view.inputError).toBe('')
  expect(view.text).toBe('a')
})
