export const BROWSER_TAB = 'browser'

export const BROWSER_TABS = [
  { value: BROWSER_TAB, label: 'Rendered' },
  { value: 'data', label: 'JSON', needsResponse: true },
  { value: 'headers', label: 'Headers', needsResponse: true },
  { value: 'timing', label: 'Timing', needsResponse: true },
  { value: 'code', label: 'Code' },
  { value: 'prompt', label: 'Prompt' }
]

export const tabNeedsResponse = tab =>
  BROWSER_TABS.some(
    ({ value, needsResponse }) => value === tab && needsResponse
  )

export const browserTabId = (tabsId, tab) => `${tabsId}-tab-${tab}`

export const browserPanelId = tabsId => `${tabsId}-details`
export const browserViewId = tabsId => `${tabsId}-view`
