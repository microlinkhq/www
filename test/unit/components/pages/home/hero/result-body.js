import { describe, expect, test } from 'vitest'

import { SEARCH_EXAMPLE } from '../../../../../../src/components/pages/home/catalog'
import {
  requestView,
  resultPanes,
  showsCopyResult,
  withoutProtocol
} from '../../../../../../src/components/pages/home/hero/result-body'

const view = (status, vertical, fullUrl = 'https://example.com') =>
  requestView({ status, D: { vertical, fullUrl } })

const panes = overrides =>
  resultPanes({
    tab: 'output',
    isLoading: false,
    isError: false,
    isRateLimited: false,
    hideTabs: false,
    hasBody: true,
    hasHeaders: true,
    hasBars: true,
    ...overrides
  })

describe('hero result view', () => {
  test('loading keeps the tabs and shows the bar', () => {
    const loading = view('loading', 'screenshot')
    expect(loading.isLoading).toBe(true)
    expect(loading.isError).toBe(false)
    expect(loading.isRateLimited).toBe(false)
    expect(loading.hideTabs).toBe(false)
  })

  test('an error hides the tabs and is not a rate limit', () => {
    const error = view('error', 'screenshot')
    expect(error.isError).toBe(true)
    expect(error.isRateLimited).toBe(false)
    expect(error.hideTabs).toBe(true)
    expect(error.isLoading).toBe(false)
  })

  test('a rate limit hides the tabs and is not an error', () => {
    const limited = view('rate-limited', 'screenshot')
    expect(limited.isRateLimited).toBe(true)
    expect(limited.isError).toBe(false)
    expect(limited.hideTabs).toBe(true)
    expect(limited.isLoading).toBe(false)
  })

  test('a finished request shows the tabs', () => {
    const done = view('success', 'screenshot')
    expect(done.isLoading).toBe(false)
    expect(done.isError).toBe(false)
    expect(done.isRateLimited).toBe(false)
    expect(done.hideTabs).toBe(false)
  })

  test('a data comment drops http and https and leaves a bare host', () => {
    expect(withoutProtocol('https://example.com/docs')).toBe('example.com/docs')
    expect(withoutProtocol('http://example.com/docs')).toBe('example.com/docs')
    expect(withoutProtocol('example.com/docs')).toBe('example.com/docs')
  })

  test('search code uses the bundled query, other products use the page URL', () => {
    expect(view('success', 'search').snippetArg).toBe(SEARCH_EXAMPLE.query)
    expect(view('success', 'screenshot').snippetArg).toBe('https://example.com')
  })

  test('the copy action needs a body and a tab the status still shows', () => {
    expect(showsCopyResult(false, { data: {} })).toBe(true)
    expect(showsCopyResult(true, { data: {} })).toBe(false)
    expect(showsCopyResult(false, null)).toBe(false)
    expect(showsCopyResult(true, null, 'prompt')).toBe(true)
    expect(showsCopyResult(false, null, 'prompt')).toBe(true)
    expect(showsCopyResult(true, null, 'output')).toBe(false)
  })

  test('each tab opens its own pane, and a hidden tab bar opens none', () => {
    expect(panes({ tab: 'output' }).output).toBe(true)
    expect(panes({ tab: 'data' }).data).toBe(true)
    expect(panes({ tab: 'headers' }).headers).toBe(true)
    expect(panes({ tab: 'timing' }).timing).toBe(true)
    expect(panes({ tab: 'code' }).code).toBe(true)
    expect(panes({ tab: 'output' }).data).toBe(false)
    const hidden = panes({ hideTabs: true, tab: 'output' })
    expect(hidden.output).toBe(false)
    expect(hidden.code).toBe(false)
    expect(hidden.prompt).toBe(false)
    const prompt = panes({ hideTabs: true, isError: true, tab: 'prompt' })
    expect(prompt.prompt).toBe(true)
    expect(prompt.error).toBe(true)
    expect(prompt.contentKey).toBe('prompt')
    const limited = panes({
      hideTabs: true,
      isRateLimited: true,
      tab: 'prompt'
    })
    expect(limited.prompt).toBe(true)
    expect(limited.rateLimited).toBe(true)
    expect(limited.contentKey).toBe('prompt')
  })

  test('the panel key follows the failure, then the selected tab', () => {
    expect(panes({ isError: true, tab: 'data' }).contentKey).toBe('error')
    expect(panes({ isRateLimited: true, tab: 'data' }).contentKey).toBe(
      'rate-limited'
    )
    expect(panes({ tab: 'headers' }).contentKey).toBe('headers')
  })

  test('a pane waits until its payload is ready', () => {
    expect(panes({ isLoading: true }).outputReady).toBe(false)
    expect(panes({ hasBody: false }).outputReady).toBe(false)
    expect(panes({ hasBody: false }).dataReady).toBe(false)
    expect(panes({ hasHeaders: false }).headersReady).toBe(false)
    expect(panes({ hasBars: false }).timingReady).toBe(false)
    expect(panes({}).outputReady).toBe(true)
    expect(panes({ isLoading: true }).loadingBar).toBe(true)
    expect(panes({ isError: true }).error).toBe(true)
    expect(panes({ isRateLimited: true }).rateLimited).toBe(true)
  })
})
