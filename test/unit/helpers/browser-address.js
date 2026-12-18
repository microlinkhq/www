import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test, vi } from 'vitest'

import {
  MAX_HISTORY,
  addToHistory,
  ensureProtocol,
  handleProtocolPaste,
  pushToStack,
  reloadTarget,
  stripForDisplay,
  toAddress,
  toNavigableUrl
} from '../../../src/helpers/browser-address'

describe('ensureProtocol', () => {
  test.each([
    ['example.com', 'https://example.com'],
    ['  example.com  ', 'https://example.com'],
    ['http://example.com', 'http://example.com'],
    ['HTTPS://example.com', 'HTTPS://example.com'],
    ['', ''],
    ['   ', '']
  ])('%j becomes %j', (input, expected) => {
    expect(ensureProtocol(input)).toBe(expected)
  })
})

test('stripForDisplay drops https and the query string', () => {
  expect(stripForDisplay('https://example.com/a?b=1')).toBe('example.com/a')
})

test('stripForDisplay drops the slash of a bare origin', () => {
  expect(stripForDisplay('https://microlink.io/')).toBe('microlink.io')
  expect(stripForDisplay('https://microlink.io/?ref=a')).toBe('microlink.io')
  expect(stripForDisplay('http://microlink.io/')).toBe('http://microlink.io')
  expect(stripForDisplay('HTTP://microlink.io/')).toBe('HTTP://microlink.io')
  expect(stripForDisplay('https://microlink.io/docs/')).toBe(
    'microlink.io/docs/'
  )
})

test('stripForDisplay keeps an http scheme visible', () => {
  expect(stripForDisplay('http://example.com/a')).toBe('http://example.com/a')
})

describe('toAddress', () => {
  test.each([
    ['example.com', 'https://example.com'],
    [' https://example.com ', 'https://example.com'],
    ['http://example.com/path', 'http://example.com/path'],
    ['HTTP://example.com', 'HTTP://example.com'],
    ['', '']
  ])('%j becomes %j', (input, expected) => {
    expect(toAddress(input)).toBe(expected)
  })
})

test('addToHistory moves a URL to the front without duplicates, capped', () => {
  const history = ['a', 'b', 'c', 'd', 'e', 'f']
  expect(addToHistory(history, 'c')).toEqual(['c', 'a', 'b', 'd', 'e', 'f'])
  expect(addToHistory(history, 'z')).toHaveLength(MAX_HISTORY)
  expect(addToHistory(history, 'z')[0]).toBe('z')
})

test('pushToStack drops the forward entries and keeps the newest ones', () => {
  expect(pushToStack(['a', 'b', 'c'], 0, 'z')).toEqual(['a', 'z'])
  const full = ['1', '2', '3', '4', '5', '6']
  expect(pushToStack(full, 5, '7')).toEqual(['2', '3', '4', '5', '6', '7'])
})

describe('handleProtocolPaste', () => {
  const paste = (
    text,
    value = '',
    selection = [value.length, value.length]
  ) => {
    const input = {
      value,
      selectionStart: selection[0],
      selectionEnd: selection[1],
      setSelectionRange: vi.fn()
    }
    const event = {
      clipboardData: { getData: () => text },
      currentTarget: input,
      preventDefault: vi.fn()
    }
    const onValue = vi.fn()
    handleProtocolPaste(event, onValue)
    return { event, onValue, input }
  }

  test('a URL without a protocol pastes natively', () => {
    const { event, onValue } = paste('example.com')
    expect(event.preventDefault).not.toHaveBeenCalled()
    expect(onValue).not.toHaveBeenCalled()
  })

  test('an http URL keeps its scheme and puts the cursor after it', () => {
    vi.useFakeTimers()
    const { event, onValue, input } = paste('http://example.com', '')
    expect(event.preventDefault).toHaveBeenCalled()
    expect(onValue).toHaveBeenCalledWith('http://example.com')
    vi.runAllTimers()
    expect(input.setSelectionRange).toHaveBeenCalledWith(18, 18)
    vi.useRealTimers()
  })

  test('the pasted scheme replaces the one the field shows', () => {
    vi.useFakeTimers()
    const { onValue, input } = paste(
      'https://secure.example',
      'http://plain.example',
      [7, 20]
    )
    expect(onValue).toHaveBeenCalledWith('https://secure.example')
    vi.runAllTimers()
    expect(input.setSelectionRange).toHaveBeenCalledWith(14, 14)
    expect(
      paste('http://plain.example', 'secure.example', [0, 14]).onValue
    ).toHaveBeenCalledWith('http://plain.example')
    vi.useRealTimers()
  })

  test('a URL with a protocol replaces the selection without it', () => {
    vi.useFakeTimers()
    const { event, onValue, input } = paste(
      ' https://example.com/x ',
      'old.com',
      [0, 7]
    )
    expect(event.preventDefault).toHaveBeenCalled()
    expect(onValue).toHaveBeenCalledWith('https://example.com/x')
    vi.runAllTimers()
    expect(input.setSelectionRange).toHaveBeenCalledWith(13, 13)
    vi.useRealTimers()
  })
})

test.each([
  ['example.com', 'https://example.com'],
  ['http://example.com/a?b=1', 'http://example.com/a?b=1'],
  ['foo', ''],
  ['not a url', ''],
  ['', '']
])('toNavigableUrl(%j) is %j', (input, expected) => {
  expect(toNavigableUrl(input)).toBe(expected)
})

const CURRENT = 'https://microlink.io/docs'

describe('reloadTarget', () => {
  test('an unfocused field reloads the current page and ignores a typed draft', () => {
    expect(
      reloadTarget({
        isFocused: false,
        fieldValue: 'example.com/other',
        currentUrl: CURRENT
      })
    ).toBe('')
  })

  test('a focused field that still shows the current page reloads it', () => {
    expect(
      reloadTarget({
        isFocused: true,
        fieldValue: 'microlink.io/docs',
        currentUrl: CURRENT
      })
    ).toBe('')
    expect(
      reloadTarget({
        isFocused: true,
        fieldValue: CURRENT,
        currentUrl: CURRENT
      })
    ).toBe('')
  })

  test('a focused field with another url submits that url', () => {
    expect(
      reloadTarget({
        isFocused: true,
        fieldValue: 'example.com/pricing',
        currentUrl: CURRENT
      })
    ).toBe('https://example.com/pricing')
    expect(
      reloadTarget({
        isFocused: true,
        fieldValue: 'http://example.com/docs',
        currentUrl: CURRENT
      })
    ).toBe('http://example.com/docs')
  })

  test('a focused field that is empty or not a url reloads the current page', () => {
    expect(
      reloadTarget({ isFocused: true, fieldValue: '', currentUrl: CURRENT })
    ).toBe('')
    expect(
      reloadTarget({
        isFocused: true,
        fieldValue: 'not a url',
        currentUrl: CURRENT
      })
    ).toBe('')
  })
})

test('reload submits a different draft and otherwise reloads in place', () => {
  const hook = fs.readFileSync(
    path.join(process.cwd(), 'src/components/hook/use-browser-navigation.js'),
    'utf8'
  )
  const reload = hook.slice(
    hook.indexOf('const handleReload'),
    hook.indexOf('const handleTabChange')
  )
  expect(reload).toContain('reloadTarget(')
  expect(reload).toMatch(/if \(draft\) return submitUrl\(draft\)/)
  expect(reload).toContain('needsResponseDetails: showsResponse')
})
