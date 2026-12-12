import React from 'react'
import styled from 'styled-components'
import { fontSizes, radii, space, theme } from 'theme'
import Box from 'components/elements/Box'
import { AddressBar } from './AddressBar'
import { NavButtons } from './NavButtons'
import { BrowserTabs } from './BrowserTabs'
import { TabActions } from './TabActions'

const ADDRESS_MAX_WIDTH = '560px'

const BrowserHeader = styled(Box)`
  backdrop-filter: saturate(180%) blur(${space[2]});
  -webkit-backdrop-filter: saturate(180%) blur(${space[2]});
  ${theme({
    display: 'grid',
    gridTemplateColumns: `minmax(max-content, 1fr) minmax(0, ${ADDRESS_MAX_WIDTH}) minmax(max-content, 1fr)`,
    alignItems: 'center',
    gap: 2,
    height: fontSizes[4],
    px: 2,
    flexShrink: 0,
    minWidth: 0,
    position: 'relative',
    zIndex: 3,
    bg: 'white80',
    borderBottom: 1,
    borderBottomColor: 'black05'
  })};
`

const SideSlot = styled(Box)`
  ${theme({ display: 'flex', alignItems: 'center', minWidth: 0 })};
`

const EndSlot = styled(SideSlot)`
  ${theme({ justifyContent: 'flex-end' })};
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
    <BrowserHeader>
      <SideSlot>
        <NavButtons
          navIndex={navIndex}
          navStack={navStack}
          handleBack={handleBack}
          handleForward={handleForward}
          outlineOffset={radii[1]}
        />
      </SideSlot>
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
      <EndSlot>
        {apiUrl && (
          <TabActions activeTab={activeTab} apiUrl={apiUrl} content={content} />
        )}
      </EndSlot>
    </BrowserHeader>
    <BrowserTabs
      tabsId={tabsId}
      activeTab={activeTab}
      handleTabChange={handleTabChange}
    />
  </>
)
