import React from 'react'
import styled from 'styled-components'
import { shadows, space, theme } from 'theme'
import Box from 'components/elements/Box'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import {
  BROWSER_TAB,
  BROWSER_TABS,
  browserPanelId,
  browserTabId,
  browserViewId
} from 'helpers/browser-tabs'
import { keepAddressFocused } from './keep-input-focused'

const BROWSER_TAB_OPTIONS = BROWSER_TABS.map(({ value, label }) => ({
  value,
  label
}))

const TabsDock = styled(Box)`
  backdrop-filter: saturate(180%) blur(${space[2]});
  -webkit-backdrop-filter: saturate(180%) blur(${space[2]});
  ${theme({
    position: 'absolute',
    right: [2, 3, 3, 3],
    bottom: [2, 3, 3, 3],
    zIndex: 4,
    maxWidth: `calc(100% - ${space[3]})`,
    overflowX: 'auto',
    bg: 'white80',
    borderRadius: 3
  })};
  box-shadow: ${shadows[0]};
`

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
