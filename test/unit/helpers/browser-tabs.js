import { describe, expect, test } from 'vitest'

import {
  BROWSER_TAB,
  BROWSER_TABS,
  browserPanelId,
  browserTabId,
  tabNeedsResponse
} from '../../../src/helpers/browser-tabs'

describe('browser tabs', () => {
  test('the browser tab comes first', () => {
    expect(BROWSER_TABS[0].value).toBe(BROWSER_TAB)
    expect(BROWSER_TABS.map(tab => tab.label)).toEqual([
      'Rendered',
      'JSON',
      'Headers',
      'Timing',
      'Code',
      'Prompt'
    ])
  })

  test.each([
    ['browser', false],
    ['code', false],
    ['prompt', false],
    ['data', true],
    ['headers', true],
    ['timing', true],
    ['unknown', false]
  ])('%s needs an API response: %s', (tab, expected) => {
    expect(tabNeedsResponse(tab)).toBe(expected)
  })

  test('tab and panel ids share the prefix', () => {
    expect(browserTabId('hero', 'code')).toBe('hero-tab-code')
    expect(browserPanelId('hero')).toBe('hero-details')
  })
})
