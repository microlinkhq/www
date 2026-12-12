import React from 'react'
import styled from 'styled-components'
import { RotateCw } from 'lucide-react'
import { theme } from 'theme'
import {
  ADDRESS_LINE_HEIGHT,
  ReloadButton,
  addressField,
  addressFocus
} from './chrome'
import {
  HISTORY_LISTBOX_ID,
  HistoryDropdown,
  getHistoryOptionId
} from './HistoryDropdown'
import { keepAddressFocused } from './keep-input-focused'

const AddressField = styled.div`
  ${addressField}

  &:focus-within {
    ${addressFocus}
  }
`

const AddressInput = styled('input')`
  ${theme({
    flex: 1,
    minWidth: 0,
    m: 0,
    py: 0,
    px: 1,
    border: 0,
    bg: 'transparent',
    fontFamily: 'sans',
    fontSize: '16px',
    lineHeight: ADDRESS_LINE_HEIGHT,
    color: 'black'
  })};
  ${({ $width }) => $width && theme({ width: $width })};
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  text-overflow: ellipsis;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:focus,
  &:focus-visible {
    outline: none;
  }
`

const getComboboxProps = ({ isFocused, history, activeIndex }) =>
  activeIndex === undefined
    ? undefined
    : {
        role: 'combobox',
        'aria-autocomplete': 'list',
        'aria-controls': HISTORY_LISTBOX_ID,
        'aria-expanded': isFocused && history.length > 0,
        'aria-activedescendant':
        activeIndex >= 0 ? getHistoryOptionId(activeIndex) : undefined
      }

export const AddressBar = ({
  ui: { isFocused },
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
  historyZIndex,
  inputWidth
}) => (
  <AddressField className='address-bar'>
    <AddressInput
      ref={inputRef}
      $width={inputWidth}
      type='url'
      size='1'
      value={displayValue}
      onChange={handleChange}
      onPaste={handlePaste}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      aria-label='Browser address bar'
      {...getComboboxProps({ isFocused, history, activeIndex })}
      spellCheck={false}
      autoComplete='off'
      autoCorrect='off'
      autoCapitalize='off'
    />
    {handleReload && (
      <ReloadButton
        type='button'
        aria-label='Reload'
        title='Reload'
        aria-busy={Boolean(isLoading)}
        onMouseDown={keepAddressFocused}
        onClick={handleReload}
      >
        <RotateCw size={16} strokeWidth={2.2} aria-hidden='true' />
      </ReloadButton>
    )}

    {isFocused && history.length > 0 && (
      <HistoryDropdown
        history={history}
        activeIndex={activeIndex}
        handleHistoryClick={handleHistoryClick}
        zIndex={historyZIndex}
      />
    )}
  </AddressField>
)
