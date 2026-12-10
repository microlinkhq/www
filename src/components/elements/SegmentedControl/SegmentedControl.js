import React, { useCallback } from 'react'
import styled from 'styled-components'
import { colors, shadows, theme, transition } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { focusRing } from 'components/elements/field-chrome'

const MOBILE_MAX_WIDTH = '767px'

export const SegmentedTrack = styled(Flex)`
  ${theme({ bg: 'black05', borderRadius: 2, p: '3px' })}
`

export const SegmentedOption = styled(Box)
  .withConfig({
    shouldForwardProp: prop => !['$active'].includes(prop)
  })
  .attrs({ as: 'button', type: 'button' })`
  ${theme({
    px: 3,
    py: '7px',
    borderRadius: '4px',
    border: 0,
    cursor: 'pointer',
    fontFamily: 'sans',
    fontSize: 0,
    fontWeight: 'regular',
    flex: 1,
    textAlign: 'center',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px'
  })}
  background: ${({ $active }) => ($active ? 'white' : 'transparent')};
  color: ${({ $active }) => ($active ? colors.black : colors.black70)};
  box-shadow: ${({ $active }) => ($active ? shadows[1] : 'none')};
  transition: background ${transition.medium}, color ${transition.medium},
    box-shadow ${transition.medium};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      color: ${colors.black};
    }
  }

  &:active {
    background: ${({ $active }) => ($active ? 'white' : 'rgba(0, 0, 0, 0.03)')};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${({ $active }) =>
      [$active && shadows[1], focusRing(colors.link)]
        .filter(Boolean)
        .join(', ')};
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid CanvasText;
    }
  }

  @media (max-width: ${MOBILE_MAX_WIDTH}) {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
`

export const SegmentedControl = ({ options, value, onChange, name }) => {
  const handleKeyDown = useCallback(
    e => {
      const currentIndex = options.findIndex(opt => opt.value === value)
      let nextIndex
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault()
        nextIndex = (currentIndex + 1) % options.length
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        nextIndex = (currentIndex - 1 + options.length) % options.length
      } else {
        return
      }
      onChange(options[nextIndex].value)
    },
    [options, value, onChange]
  )

  return (
    <SegmentedTrack role='radiogroup' aria-label={name}>
      {options.map(opt => {
        const isActive = value === opt.value
        return (
          <SegmentedOption
            key={opt.value}
            role='radio'
            aria-checked={isActive}
            tabIndex={isActive ? 0 : -1}
            $active={isActive}
            onClick={() => onChange(opt.value)}
            onKeyDown={handleKeyDown}
          >
            {opt.icon && <opt.icon />}
            {opt.label}
          </SegmentedOption>
        )
      })}
    </SegmentedTrack>
  )
}
