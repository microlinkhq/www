import React from 'react'
import styled from 'styled-components'
import { borders, colors, fontSizes, radii, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { AddressBar } from './AddressBar'
import { NavButtons } from './NavButtons'

const BrowserHeader = styled(Flex)`
  ${theme({
    bg: 'white',
    height: fontSizes[4],
    alignItems: 'center',
    px: 2,
    gap: 2,
    flexShrink: 0,
    minWidth: 0,
    position: 'relative',
    zIndex: 2
  })};
  border-bottom: ${borders[1]} ${colors.black05};
  border-radius: ${radii[5]} ${radii[5]} 0 0;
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
  handleHistoryClick
}) => (
  <BrowserHeader>
    <NavButtons
      navIndex={navIndex}
      navStack={navStack}
      handleBack={handleBack}
      handleForward={handleForward}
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
      handleHistoryClick={handleHistoryClick}
      historyZIndex={100}
      inputWidth={0}
    />
  </BrowserHeader>
)
