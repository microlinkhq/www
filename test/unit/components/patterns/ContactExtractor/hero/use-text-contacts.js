import { act, createElement } from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import {
  READER_FAILED,
  useTextContacts
} from '../../../../../../src/components/patterns/ContactExtractor/hero/use-text-contacts'
import {
  recallText,
  rememberText
} from '../../../../../../src/components/patterns/ContactExtractor/last-read'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/read-contacts', () => ({
  readContacts: (...args) => globalThis.__readContacts(...args)
}))

const FOUND = { emails: ['a@example.com'], phones: [] }

let root
let view

const Probe = () => {
  view = useTextContacts('Paste some text.')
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
  rememberText(null)
  vi.unstubAllGlobals()
})

const holdReader = async text => {
  let release
  vi.resetModules()
  vi.doMock('helpers/read-contacts', async () => {
    await new Promise(resolve => {
      release = resolve
    })
    return { readContacts: () => FOUND }
  })
  await act(async () => {
    view.read(text, [])
  })
  await vi.waitFor(() => expect(release).toBeDefined())
  return release
}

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

test('a text replaced before the reader loads is not read', async () => {
  await act(async () => {
    view.read('older', [])
    view.read('newer', [])
  })
  expect(globalThis.__readContacts.mock.calls).toEqual([['newer', []]])
  expect(view.isLoading).toBe(false)
})

test('typing clears the message about an empty text', async () => {
  await read(' ')
  expect(view.inputError).not.toBe('')
  await act(async () => view.handleChange({ target: { value: 'a' } }))
  expect(view.inputError).toBe('')
  expect(view.text).toBe('a')
})

test('the last text and its contacts are there on the next page', async () => {
  await act(async () =>
    view.handleChange({ target: { value: 'a@example.com' } })
  )
  await read('a@example.com')
  await act(async () => root.unmount())
  root = createHeadlessRoot({ window: {} })
  await act(async () => root.render(createElement(Probe)))
  expect(view.text).toBe('a@example.com')
  expect(view.result.emails).toEqual(FOUND.emails)
  await act(async () => view.readAgain([]))
  expect(globalThis.__readContacts).toHaveBeenCalledTimes(1)
  await act(async () => view.readAgain(['US']))
  expect(globalThis.__readContacts).toHaveBeenLastCalledWith('a@example.com', [
    'US'
  ])
})

test('an empty text is not carried to the next page', async () => {
  await read('a@example.com')
  await read(' ')
  expect(recallText()).toBeNull()
})

test('a text that could not be read is not carried, nor the one before', async () => {
  await read('a@example.com')
  globalThis.__readContacts.mockImplementationOnce(() => {
    throw new Error('offline')
  })
  await read('b@example.com')
  expect(recallText()).toBeNull()
})

test('a text read after its page was left is not carried', async () => {
  await act(async () => {
    view.read('a@example.com', [])
    root.unmount()
  })
  await vi.waitFor(() =>
    expect(globalThis.__readContacts).toHaveBeenCalledTimes(1)
  )
  expect(recallText()).toBeNull()
})

test('an empty text drops the read before it and its result', async () => {
  await read('a@example.com')
  await act(async () => {
    view.read('older', [])
    view.read(' ', [])
  })
  expect(view.result).toBeNull()
  expect(view.inputError).not.toBe('')
  expect(view.isLoading).toBe(false)
  await act(async () => view.readAgain(['US']))
  expect(view.result).toBeNull()
  expect(globalThis.__readContacts).toHaveBeenCalledTimes(1)
})

test('an empty text stops the spinner at once', async () => {
  await act(async () => {
    view.read('older', [])
  })
  const release = await holdReader('older')
  expect(view.isLoading).toBe(true)
  await read(' ')
  expect(view.isLoading).toBe(false)
  await act(async () => release())
  expect(view.result).toBeNull()
  vi.doUnmock('helpers/read-contacts')
})

test('a replaced read leaves the spinner to the last one', async () => {
  const releaseOlder = await holdReader('older')
  const releaseLast = await holdReader('last')
  await act(async () => releaseOlder())
  await act(async () => new Promise(resolve => setTimeout(resolve, 20)))
  expect(view.isLoading).toBe(true)
  await act(async () => releaseLast())
  await vi.waitFor(() => expect(view.isLoading).toBe(false))
  expect(view.result.emails).toEqual(FOUND.emails)
  vi.doUnmock('helpers/read-contacts')
})

test('an empty text drops the failure before it', async () => {
  globalThis.__readContacts.mockImplementationOnce(() => {
    throw new Error('offline')
  })
  await read('a@example.com')
  await read(' ')
  expect(view.error).toBeNull()
})

test('a reader that does not load says nothing about a dropped text', async () => {
  vi.resetModules()
  vi.doMock('helpers/read-contacts', () => {
    throw new Error('offline')
  })
  await read('a@example.com')
  await vi.waitFor(() => expect(view.error).not.toBeNull())
  await act(async () => {
    view.read('older', [])
    view.read(' ', [])
  })
  await vi.waitFor(() => expect(view.isLoading).toBe(false))
  expect(view.error).toBeNull()
  vi.doUnmock('helpers/read-contacts')
})
