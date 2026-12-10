import React from 'react'

import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

export const RESULT_TABS = [
  { key: 'output', label: 'Output' },
  { key: 'data', label: 'Data' },
  { key: 'headers', label: 'Headers' },
  { key: 'timing', label: 'Timing' },
  { key: 'code', label: 'Code' }
]

const RESULT_TAB_OPTIONS = RESULT_TABS.map(({ key, label }) => ({
  value: key,
  label
}))

export const RESULT_PANEL_ID = 'hero-tabpanel'

export const resultTabId = key => `hero-tab-${key}`

const resultPanelId = () => RESULT_PANEL_ID

export const ResultTabs = ({ tab, setTab }) => (
  <SegmentedTabs
    label='Response views'
    options={RESULT_TAB_OPTIONS}
    value={tab}
    onChange={setTab}
    tabId={resultTabId}
    panelId={resultPanelId}
  />
)
