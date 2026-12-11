import React from 'react'
import styled from 'styled-components'
import { fontSizes, radii, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { AddressBar } from './AddressBar'
import { NavButtons } from './NavButtons'
import { BrowserTabs } from './BrowserTabs'

const BrowserHeader = styled(Flex)`
  ${theme({
    bg: 'white',
    height: fontSizes[4],
    alignItems: 'center',
    px: 2,
    gap: 1,
    flexShrink: 0,
    minWidth: 0,
    position: 'relative',
    zIndex: 3,
    borderBottom: 1,
    borderBottomColor: 'black05'
  })};
`

export const BrowserToolbar = ({
  navIndex,
  navStack,
  handleBack,
  handleForward,
  ui,
  inputRef,
  displayValue,
  handleChange,
  handlePaste,
  handleFocus,
  handleBlur,
  handleKeyDown,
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
    <BrowserTabs
      tabsId={tabsId}
      activeTab={activeTab}
      handleTabChange={handleTabChange}
      apiUrl={apiUrl}
      content={content}
    />
    <BrowserHeader>
      <NavButtons
        navIndex={navIndex}
        navStack={navStack}
        handleBack={handleBack}
        handleForward={handleForward}
        outlineOffset={radii[1]}
      />
      <AddressBar
        ui={ui}
        inputRef={inputRef}
        displayValue={displayValue}
        handleChange={handleChange}
        handlePaste={handlePaste}
        handleFocus={handleFocus}
        handleBlur={handleBlur}
        handleKeyDown={handleKeyDown}
        history={history}
        activeIndex={activeIndex}
        handleHistoryClick={handleHistoryClick}
      />
    </BrowserHeader>
  </>
)
