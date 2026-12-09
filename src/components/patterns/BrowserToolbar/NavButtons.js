import React from 'react'
import styled from 'styled-components'
import { borders, colors, theme, transition } from 'theme'
import Flex from 'components/elements/Flex'
import { keepInputFocused } from './keep-input-focused'

const NavButtonGroup = styled(Flex)`
  ${theme({ alignItems: 'center', gap: 1, flexShrink: 0 })};
`

const NavArrow = styled('button')`
  ${theme({
    bg: 'transparent',
    p: 1,
    color: 'gray5',
    display: 'flex',
    alignItems: 'center',
    borderRadius: 1,
    lineHeight: 0
  })};
  border: none;
  cursor: default;
  transition: color ${transition.short}, background ${transition.short},
    border-color ${transition.short};

  &:not(:disabled) {
    cursor: pointer;
    color: ${colors.gray7};

    &:hover {
      color: ${colors.gray8};
      background: ${colors.gray1};
    }

    &:active {
      color: ${colors.black60};
    }
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    ${({ $outlineOffset }) =>
      $outlineOffset && `outline-offset: ${$outlineOffset};`}
  }
`

export const NavButtons = ({
  navIndex,
  navStack,
  handleBack,
  handleForward,
  outlineOffset
}) => (
  <NavButtonGroup>
    <NavArrow
      type='button'
      $outlineOffset={outlineOffset}
      aria-label='Go back'
      disabled={navIndex === 0}
      onMouseDown={keepInputFocused}
      onClick={handleBack}
    >
      <svg
        width='7'
        height='12'
        viewBox='0 0 7 12'
        fill='none'
        aria-hidden='true'
      >
        <path
          d='M6 1L1 6l5 5'
          stroke='currentColor'
          strokeWidth='1.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </NavArrow>
    <NavArrow
      type='button'
      $outlineOffset={outlineOffset}
      aria-label='Go forward'
      disabled={navIndex >= navStack.length - 1}
      onMouseDown={keepInputFocused}
      onClick={handleForward}
    >
      <svg
        width='7'
        height='12'
        viewBox='0 0 7 12'
        fill='none'
        aria-hidden='true'
      >
        <path
          d='M1 1l5 5-5 5'
          stroke='currentColor'
          strokeWidth='1.5'
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </svg>
    </NavArrow>
  </NavButtonGroup>
)
