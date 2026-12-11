import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { TerminalButton } from 'components/elements/Terminal/Terminal'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import {
  BROWSER_TAB,
  BROWSER_TABS,
  browserPanelId,
  browserTabId,
  browserViewId
} from 'helpers/browser-tabs'
import { keepAddressFocused } from './keep-input-focused'
import { TabActions } from './TabActions'

const BROWSER_TAB_OPTIONS = BROWSER_TABS.map(({ value, label }) => ({
  value,
  label
}))

const TabStrip = styled(Flex)`
  ${theme({
    bg: 'gray1',
    alignItems: 'stretch',
    flexShrink: 0,
    minWidth: 0,
    borderBottom: 1,
    borderBottomColor: 'black10'
  })};
`

const TabsSlot = styled(Box)`
  ${theme({ flex: 1, minWidth: 0 })};
`

const WindowButtons = styled(Flex)`
  ${theme({
    display: ['none', 'flex', 'flex', 'flex'],
    alignItems: 'center',
    flexShrink: 0,
    px: 3,
    borderRight: 1,
    borderRightColor: 'black10'
  })};
`

export const BrowserTabs = ({
  tabsId,
  activeTab,
  handleTabChange,
  apiUrl,
  content
}) => (
  <TabStrip>
    <WindowButtons aria-hidden='true'>
      <TerminalButton.Red />
      <TerminalButton.Yellow />
      <TerminalButton.Green />
    </WindowButtons>
    <TabsSlot>
      <SegmentedTabs
        look='window'
        label='Browser views'
        options={BROWSER_TAB_OPTIONS}
        value={activeTab}
        onChange={handleTabChange}
        onTabMouseDown={keepAddressFocused}
        tabId={tab => browserTabId(tabsId, tab)}
        panelId={tab =>
          tab === BROWSER_TAB ? browserViewId(tabsId) : browserPanelId(tabsId)}
      />
    </TabsSlot>
    {apiUrl && (
      <TabActions activeTab={activeTab} apiUrl={apiUrl} content={content} />
    )}
  </TabStrip>
)
