import React from 'react'
import styled from 'styled-components'
import { radii, theme } from 'theme'
import { AddressBar } from './AddressBar'
import { NavButtons } from './NavButtons'
import { BrowserTabs } from './BrowserTabs'
import { TabActions } from './TabActions'
import { ADDRESS_MAX_WIDTH, NavSlot, TOOLBAR_LAYOUT, frosted } from './chrome'

const BrowserHeader = styled.div`
  ${frosted}
  ${theme({
    ...TOOLBAR_LAYOUT,
    gridTemplateColumns: [
      'auto minmax(0, 1fr) auto',
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
      `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`
    ],
    flexShrink: 0,
    minWidth: 0,
    position: 'relative',
    zIndex: 3
  })};
`

export const BrowserToolbar = ({
  navIndex,
  navStack,
  handleBack,
  handleForward,
  isFocused,
  inputRef,
  displayValue,
  handleChange,
  handlePaste,
  handleFocus,
  handleBlur,
  handleKeyDown,
  handleReload,
  isLoading,
  history,
  activeIndex,
  handleHistoryClick,
  tabsId,
  activeTab,
  handleTabChange,
  apiUrl,
  content
}) => (
  <>
    <BrowserHeader>
      <NavSlot>
        <NavButtons
          navIndex={navIndex}
          navStack={navStack}
          handleBack={handleBack}
          handleForward={handleForward}
          outlineOffset={radii[1]}
        />
      </NavSlot>
      <AddressBar
        isFocused={isFocused}
        inputRef={inputRef}
        displayValue={displayValue}
        handleChange={handleChange}
        handlePaste={handlePaste}
        handleFocus={handleFocus}
        handleBlur={handleBlur}
        handleKeyDown={handleKeyDown}
        handleReload={handleReload}
        isLoading={isLoading}
        history={history}
        activeIndex={activeIndex}
        handleHistoryClick={handleHistoryClick}
      />
      <TabActions activeTab={activeTab} apiUrl={apiUrl} content={content} />
    </BrowserHeader>
    <BrowserTabs
      tabsId={tabsId}
      activeTab={activeTab}
      handleTabChange={handleTabChange}
    />
  </>
)
