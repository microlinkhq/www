import React from 'react'

import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

export const RESULT_TABS = [
  { key: 'output', label: 'Rendered' },
  { key: 'data', label: 'JSON' },
  { key: 'headers', label: 'Headers' },
  { key: 'timing', label: 'Timing' },
  { key: 'code', label: 'Code' },
  { key: 'prompt', label: 'Prompt' }
]

const RESULT_TAB_OPTIONS = RESULT_TABS.map(({ key, label }) => ({
  value: key,
  label
}))

const RESULT_TAB_ID_PREFIX = 'hero-tab'

export const RESULT_PANEL_ID = 'hero-tabpanel'

const indexOfTab = key => RESULT_TABS.findIndex(tab => tab.key === key)

export const resultTabId = key => `${RESULT_TAB_ID_PREFIX}-${indexOfTab(key)}`

export const ResultTabs = ({ tab, setTab }) => (
  <SegmentedTabs
    label='Response views'
    options={RESULT_TAB_OPTIONS}
    value={tab}
    onChange={setTab}
    tabId={resultTabId}
    panelId={() => RESULT_PANEL_ID}
  />
)
