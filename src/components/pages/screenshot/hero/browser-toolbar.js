import React from 'react'
import styled from 'styled-components'
import {
  borders,
  colors,
  fontSizes,
  radii,
  space,
  theme,
  transition
} from 'theme'
import { Terminal as TerminalIcon } from 'lucide-react'
import Button from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import { AddressBar } from 'components/patterns/BrowserToolbar/AddressBar'
import { NavButtons } from 'components/patterns/BrowserToolbar/NavButtons'

const NerdButton = styled(Button)`
  &&& {
    ${theme({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      height: space[4],
      minHeight: space[4],
      maxHeight: space[4],
      width: space[4],
      minWidth: space[4],
      p: 0,
      borderRadius: 4,
      flexShrink: 0,
      whiteSpace: 'nowrap'
    })};
    background: ${p => (p.$active ? colors.black : 'transparent')};
    border: ${borders[1]} ${p => (p.$active ? colors.black : colors.black10)};
    box-shadow: none;
    color: ${p => (p.$active ? colors.white : colors.gray6)};
    transition: background ${transition.short}, border-color ${transition.short},
      color ${transition.short}, box-shadow ${transition.short};
  }

  &&&:hover:not(:disabled) {
    background: ${p => (p.$active ? colors.black : colors.gray1)};
    border-color: ${p => (p.$active ? colors.gray7 : colors.black20)};
    color: ${p => (p.$active ? colors.white : colors.gray7)};
    box-shadow: none;
  }

  &&&:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    outline-offset: ${radii[1]};
  }
`

const BrowserHeader = styled(Flex)`
  ${theme({
    bg: 'white',
    height: fontSizes[4],
    alignItems: 'center',
    px: 2,
    gap: 1,
    flexShrink: 0,
    minWidth: '0'
  })};
  border-bottom: ${borders[1]} ${colors.black05};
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
  showNerdStats,
  handleNerdClick
}) => (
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
    <NerdButton
      $active={showNerdStats}
      type='button'
      aria-label={showNerdStats ? 'Hide nerd stats' : 'Show nerd stats'}
      aria-pressed={showNerdStats}
      onClick={handleNerdClick}
    >
      <TerminalIcon size={16} aria-hidden='true' />
    </NerdButton>
  </BrowserHeader>
)
