import React from 'react'

import { HeroEditorTabs } from 'components/patterns/MultiCodeEditor/hero-editor-tabs'

export const RESULT_TABS = [
  { key: 'output', label: 'Output' },
  { key: 'data', label: 'Data' },
  { key: 'headers', label: 'Headers' },
  { key: 'timing', label: 'Timing' },
  { key: 'code', label: 'Code' }
]

const RESULT_TAB_ID_PREFIX = 'hero-tab'

export const RESULT_PANEL_ID = 'hero-tabpanel'

const indexOfTab = key => RESULT_TABS.findIndex(tab => tab.key === key)

export const resultTabId = key => `${RESULT_TAB_ID_PREFIX}-${indexOfTab(key)}`

export const ResultTabs = ({ tab, setTab }) => (
  <HeroEditorTabs
    examples={RESULT_TABS}
    selectedIndex={indexOfTab(tab)}
    onSelect={index => setTab(RESULT_TABS[index].key)}
    ariaLabel='Response views'
    idPrefix={RESULT_TAB_ID_PREFIX}
    controlsId={RESULT_PANEL_ID}
  />
)
