import React from 'react'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import {
  BROWSER_TAB,
  BROWSER_TABS,
  browserPanelId,
  browserTabId,
  browserViewId
} from 'helpers/browser-tabs'
import { TabsDock } from './chrome'
import { keepAddressFocused } from './keep-input-focused'

const BROWSER_TAB_OPTIONS = BROWSER_TABS.map(({ value, label }) => ({
  value,
  label
}))

export const BrowserTabs = ({ tabsId, activeTab, handleTabChange }) => (
  <TabsDock>
    <SegmentedTabs
      label='Browser views'
      options={BROWSER_TAB_OPTIONS}
      value={activeTab}
      onChange={handleTabChange}
      onTabMouseDown={keepAddressFocused}
      tabId={tab => browserTabId(tabsId, tab)}
      panelId={tab =>
        tab === BROWSER_TAB ? browserViewId(tabsId) : browserPanelId(tabsId)}
    />
  </TabsDock>
)
