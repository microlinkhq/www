import React from 'react'
import styled, { css, keyframes } from 'styled-components'
import {
  borders,
  colors,
  gradient,
  shadows,
  space,
  theme,
  transition
} from 'theme'
import Flex from 'components/elements/Flex'
import {
  HISTORY_LISTBOX_ID,
  HistoryDropdown,
  getHistoryOptionId
} from './HistoryDropdown'

const caretPulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 0 2px ${colors.black20};
    border-color: ${colors.gray6};
    background: ${colors.white};
  }
  50% {
    box-shadow: ${shadows[0]};
    border-color: ${colors.black20};
    background: ${colors.white95};
  }
`

const AddressField = styled(Flex)`
  ${theme({
    flex: 1,
    bg: 'gray1',
    borderRadius: 4,
    height: space[4],
    alignItems: 'center',
    justifyContent: 'center',
    px: 2,
    gap: 2,
    minWidth: '0'
  })};
  border: ${borders[1]} transparent;
  position: relative;
  transition: box-shadow ${transition.medium}, background ${transition.medium},
    border-color ${transition.medium};

  &:hover {
    background: ${colors.gray1};
    border-color: ${colors.black10};
    box-shadow: none;

    input {
      color: ${colors.gray8};
    }
  }

  ${({ $glowing }) =>
    $glowing &&
    css`
      background: ${colors.white};
      border-color: ${colors.black10};
      box-shadow: ${shadows[0]};
    `}

  ${({ $isPulsing }) =>
    $isPulsing &&
    css`
      animation: ${caretPulse} 2s ease-in-out 2;
    `}

  ${({ $active, $isPulsing }) =>
    $active &&
    !$isPulsing &&
    css`
      background: ${colors.white};
      border-color: ${colors.black10};
      box-shadow: ${shadows[0]};
    `}

  &:focus-within {
    background: ${colors.white};
    border-color: ${colors.black10};
    box-shadow: ${shadows[0]};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    animation: none;
    box-shadow: none;
  }
`

const AddressInput = styled('input')`
  ${theme({
    bg: 'transparent',
    p: 0,
    m: 0,
    flex: 1,
    minWidth: '0',
    fontSize: [1, 1, 0, 0],
    fontFamily: 'sans',
    letterSpacing: 0
  })};
  ${({ $width }) => theme({ width: $width })};
  border: none;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  font-weight: 400;
  color: ${({ $active }) => ($active ? colors.gray8 : colors.gray6)};
  text-align: left;
  transition: color ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  caret-color: ${colors.gray8};

  &::selection {
    background: ${colors.black20};
    color: ${colors.black};
  }

  &:focus {
    outline: none;
    color: ${colors.black};
    text-align: left;
  }
`

const addressPromptArrowNudge = keyframes`
  0%, 100% {
    transform: translateX(0);
    opacity: 0.75;
  }
  50% {
    transform: translateX(-${space[1]});
    opacity: 1;
  }
`

const AddressPrompt = styled('span')`
  ${theme({
    display: ['none', 'none', 'inline-flex', 'inline-flex'],
    alignItems: 'center',
    flexShrink: 0,
    mr: 1,
    fontSize: 0,
    fontFamily: 'sans',
    letterSpacing: 0
  })};
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
  transition: opacity 0.2s ease, transform 0.2s ease, color 0.2s ease;
  opacity: ${p => (p.$visible ? 1 : 0)};
  transform: translateX(${p => (p.$visible ? 0 : space[1])});

  .address-prompt__label {
    background-image: ${gradient};
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .address-prompt__arrow {
    ${theme({
      display: 'inline-flex',
      alignItems: 'center',
      mr: 1,
      fontSize: 1,
      lineHeight: 0,
      mt: 1
    })};
    background-image: ${gradient};
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: ${addressPromptArrowNudge} 1.2s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    .address-prompt__arrow {
      animation: none;
    }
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
  ui: { isGlowing, isAttractMode, isPulsing, isFocused, hasInteracted },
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
  historyZIndex,
  inputWidth
}) => (
  <AddressField
    className='address-bar'
    $glowing={isGlowing}
    $active={isAttractMode}
    $isPulsing={isPulsing}
  >
    <svg
      width='11'
      height='13'
      viewBox='0 0 11 13'
      fill='none'
      aria-hidden='true'
      css={theme({ flexShrink: 0 })}
    >
      <rect x='1' y='5.5' width='9' height='7' rx='1.5' fill={colors.black40} />
      <path
        d='M3 5.5V3.5a2.5 2.5 0 015 0v2'
        stroke={colors.black40}
        strokeWidth='1.4'
        strokeLinecap='round'
      />
    </svg>
    <AddressInput
      ref={inputRef}
      $width={inputWidth}
      $active={isFocused || isAttractMode}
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
    <AddressPrompt $visible={!isFocused && !hasInteracted} aria-hidden='true'>
      <span className='address-prompt__arrow'>←</span>
      <span className='address-prompt__label'>Type any URL</span>
    </AddressPrompt>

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
