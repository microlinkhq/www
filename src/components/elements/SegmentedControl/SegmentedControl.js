import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { colors, shadows, theme, transition } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { focusRing } from 'components/elements/field-chrome'
import { FadeBackgroundHorizontalProvider } from 'components/elements/FadeBackground/FadeBackground'

import { prefersReducedMotion } from 'helpers/reduced-motion'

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

const noId = () => undefined

const forward = (index, count) => (index + 1) % count
const backward = (index, count) => (index - 1 + count) % count

export const TAB_MOVES = {
  ArrowRight: forward,
  ArrowLeft: backward,
  Home: () => 0,
  End: (index, count) => count - 1
}

export const RADIO_MOVES = {
  ...TAB_MOVES,
  ArrowDown: forward,
  ArrowUp: backward
}

export const nextSegmentIndex = (moves, key, index, count) =>
  count > 0 && moves[key] ? moves[key](index, count) : null

export const handleSegmentKeyDown = ({
  event,
  moves,
  options,
  value,
  onChange
}) => {
  const current = Math.max(
    0,
    options.findIndex(option => option.value === value)
  )
  const next = nextSegmentIndex(moves, event.key, current, options.length)
  if (next === null) return
  event.preventDefault()
  onChange(options[next].value)
  event.currentTarget.querySelectorAll('button')[next]?.focus()
}

const tabStopOf = (options, value) =>
  options.some(option => option.value === value) ? value : options[0]?.value

const SegmentLabel = ({ option }) => (
  <>
    {option.icon && <option.icon />}
    {option.label}
  </>
)

const ScrollingTrack = styled(SegmentedTrack)`
  ${theme({
    flexWrap: 'nowrap',
    width: 'fit-content',
    maxWidth: '100%',
    overflowX: 'auto',
    overflowY: 'hidden'
  })}
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`

const ScrollingOption = styled(SegmentedOption)`
  ${theme({ flex: 'none', whiteSpace: 'nowrap' })}
`

export const revealSelectedSegment = strip => {
  const selected = strip?.querySelector(
    '[aria-selected="true"], [aria-checked="true"]'
  )
  if (!selected || strip.scrollWidth <= strip.clientWidth) return

  strip.scrollTo({
    left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
  })
}

export const useRevealSelected = (stripRef, value) => {
  useEffect(() => {
    revealSelectedSegment(stripRef.current)
  }, [stripRef, value])
}

const ScrollingStrip = ({ value, children, ...props }) => {
  const stripRef = useRef(null)
  useRevealSelected(stripRef, value)

  return (
    <FadeBackgroundHorizontalProvider
      containerRef={stripRef}
      fadeColor={colors.white}
    >
      <ScrollingTrack ref={stripRef} {...props}>
        {children}
      </ScrollingTrack>
    </FadeBackgroundHorizontalProvider>
  )
}

export const SegmentedControl = ({
  options,
  value,
  onChange,
  name,
  scrollable = false
}) => {
  const tabStop = tabStopOf(options, value)
  const Option = scrollable ? ScrollingOption : SegmentedOption
  const track = {
    role: 'radiogroup',
    'aria-label': name,
    onKeyDown: event =>
      handleSegmentKeyDown({
        event,
        moves: RADIO_MOVES,
        options,
        value,
        onChange
      })
  }
  const radios = options.map(option => {
    const isActive = value === option.value
    return (
      <Option
        key={option.value}
        role='radio'
        aria-checked={isActive}
        tabIndex={option.value === tabStop ? 0 : -1}
        $active={isActive}
        onClick={() => onChange(option.value)}
      >
        <SegmentLabel option={option} />
      </Option>
    )
  })

  return scrollable
    ? (
      <ScrollingStrip value={value} {...track}>
        {radios}
      </ScrollingStrip>
      )
    : (
      <SegmentedTrack {...track}>{radios}</SegmentedTrack>
      )
}

export const SegmentedTabs = ({
  options,
  value,
  onChange,
  label,
  tabId = noId,
  panelId = noId
}) => {
  const tabStop = tabStopOf(options, value)

  return (
    <ScrollingStrip
      value={value}
      role='tablist'
      aria-label={label}
      onKeyDown={event =>
        handleSegmentKeyDown({
          event,
          moves: TAB_MOVES,
          options,
          value,
          onChange
        })}
    >
      {options.map(option => {
        const isActive = option.value === value
        return (
          <ScrollingOption
            key={option.value}
            id={tabId(option.value)}
            role='tab'
            aria-selected={isActive}
            aria-controls={panelId(option.value)}
            tabIndex={option.value === tabStop ? 0 : -1}
            $active={isActive}
            onClick={() => onChange(option.value)}
          >
            <SegmentLabel option={option} />
          </ScrollingOption>
        )
      })}
    </ScrollingStrip>
  )
}
