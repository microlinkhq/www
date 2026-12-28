import React, { isValidElement, useEffect, useRef } from 'react'
import { Link as GatsbyLink } from 'gatsby'
import styled, { css } from 'styled-components'
import { colors, shadows, theme, touchTargets, transition } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { focusRing } from 'components/elements/field-chrome'
import { FadeBackgroundHorizontalProvider } from 'components/elements/FadeBackground/FadeBackground'

import { withAnalytics } from 'helpers/hoc/with-analytics'
import { prefersReducedMotion } from 'helpers/reduced-motion'

const MOBILE_MAX_WIDTH = '767px'

export const SegmentedTrack = styled(Flex)`
  ${theme({ bg: 'black05', borderRadius: 2, p: '3px' })}
`

const segmentStyle = css`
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

export const SegmentedOption = styled(Box)
  .withConfig({
    shouldForwardProp: prop => !['$active'].includes(prop)
  })
  .attrs({ as: 'button', type: 'button' })`
  ${segmentStyle}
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
  if (options[next].value !== value) onChange(options[next].value)
  event.currentTarget.querySelectorAll('button')[next]?.focus()
}

const tabStopOf = (options, value) =>
  options.some(option => option.value === value) ? value : options[0]?.value

const SegmentLabel = ({ option }) => (
  <>
    {isValidElement(option.icon) ? option.icon : option.icon && <option.icon />}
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

const ContentSizedOption = styled(SegmentedOption)`
  ${theme({ flex: 'none', whiteSpace: 'nowrap' })}
`

const LinkOption = withAnalytics(styled(GatsbyLink)`
  ${segmentStyle}
  ${theme({ flex: 'none', whiteSpace: 'nowrap', textDecoration: 'none' })}
`)

const WrappingTrack = styled(SegmentedTrack)`
  ${theme({ flexWrap: 'wrap', justifyContent: 'center' })}
`

const SCROLL_AXES = {
  x: {
    scrollSize: 'scrollWidth',
    clientSize: 'clientWidth',
    offset: 'offsetLeft',
    size: 'offsetWidth',
    edge: 'left'
  },
  y: {
    scrollSize: 'scrollHeight',
    clientSize: 'clientHeight',
    offset: 'offsetTop',
    size: 'offsetHeight',
    edge: 'top'
  }
}

export const revealAxisOf = strip =>
  strip?.getAttribute?.('aria-orientation') === 'vertical' ? 'y' : 'x'

export const revealSelectedSegment = (strip, axis = revealAxisOf(strip)) => {
  const { scrollSize, clientSize, offset, size, edge } = SCROLL_AXES[axis]
  const selected = strip?.querySelector(
    '[aria-selected="true"], [aria-checked="true"], [aria-current="page"]'
  )
  if (!selected || strip[scrollSize] <= strip[clientSize]) return

  strip.scrollTo({
    [edge]: selected[offset] - (strip[clientSize] - selected[size]) / 2,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
  })
}

export const useRevealSelected = (stripRef, value, axis) => {
  useEffect(() => {
    revealSelectedSegment(stripRef.current, axis)
  }, [stripRef, value, axis])
}

export const useStripRef = trackRef => {
  const ownRef = useRef(null)
  return trackRef || ownRef
}

const WINDOW_TAB_HEIGHT = '36px'

const WindowTrack = styled(Flex)`
  ${theme({
    alignItems: 'stretch',
    flexWrap: 'nowrap',
    width: '100%',
    minWidth: 0,
    overflowX: 'auto',
    overflowY: 'hidden'
  })}
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`

const WindowTab = styled(Box)
  .withConfig({
    shouldForwardProp: prop => !['$active'].includes(prop)
  })
  .attrs({ as: 'button', type: 'button' })`
  ${({ $active }) =>
    theme({
      appearance: 'none',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 'none',
      gap: 2,
      height: [
        touchTargets.minHeight,
        WINDOW_TAB_HEIGHT,
        WINDOW_TAB_HEIGHT,
        WINDOW_TAB_HEIGHT
      ],
      px: 2,
      py: 0,
      mb: '-1px',
      border: 0,
      borderRight: 1,
      borderRightColor: 'black10',
      borderBottom: 1,
      borderBottomColor: $active ? 'white' : 'transparent',
      borderRadius: 0,
      bg: $active ? 'white' : 'transparent',
      color: $active ? 'black' : 'black50',
      fontFamily: 'sans',
      fontSize: 0,
      fontWeight: 'regular',
      lineHeight: 0,
      whiteSpace: 'nowrap',
      cursor: 'pointer'
    })}
  transition: color ${transition.short}, background-color ${transition.short},
    border-color ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ color: 'black' })};
    }
  }

  &:focus-visible {
    ${theme({ zIndex: 1 })};
    outline: 2px solid ${colors.link};
    outline-offset: -2px;
  }
`

export const CARD_TRACK_INLINE_SPACE = 1

const CardTrack = styled(Flex)`
  ${theme({
    position: 'relative',
    flexDirection: 'column',
    gap: 2,
    height: '100%',
    minWidth: 0,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    px: CARD_TRACK_INLINE_SPACE,
    scrollSnapType: 'y proximity'
  })}
`

const CardTab = styled(Box)
  .withConfig({
    shouldForwardProp: prop => !['$active'].includes(prop)
  })
  .attrs({ as: 'button', type: 'button' })`
  ${({ $active }) =>
    theme({
      appearance: 'none',
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
      gap: 3,
      width: '100%',
      p: 3,
      m: 0,
      border: 1,
      borderColor: $active ? 'secondary' : 'gray2',
      borderRadius: 3,
      bg: $active ? 'pinkest' : 'white',
      boxShadow: $active ? `inset 0 0 0 1px ${colors.secondary}` : 'none',
      color: 'inherit',
      fontFamily: 'sans',
      textAlign: 'left',
      overflow: 'hidden',
      scrollSnapAlign: 'start',
      cursor: 'pointer'
    })}
  transition: border-color ${transition.medium},
    background-color ${transition.medium}, box-shadow ${transition.medium};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover:not([aria-selected='true']) {
      ${theme({ borderColor: 'gray4' })};
    }
  }

  &:focus-visible {
    outline: 2px solid ${colors.secondary};
    outline-offset: 2px;
  }

  @media (forced-colors: active) {
    &:focus-visible {
      outline: 2px solid CanvasText;
    }
  }
`

const ScrollingStrip = ({
  value,
  children,
  trackRef,
  Track = ScrollingTrack,
  fadeColor = colors.white,
  ...props
}) => {
  const stripRef = useStripRef(trackRef)
  useRevealSelected(stripRef, value)

  return (
    <FadeBackgroundHorizontalProvider
      containerRef={stripRef}
      fadeColor={fadeColor}
    >
      <Track ref={stripRef} {...props}>
        {children}
      </Track>
    </FadeBackgroundHorizontalProvider>
  )
}

const CardStrip = ({ value, children, trackRef, ...props }) => {
  const stripRef = useStripRef(trackRef)
  useRevealSelected(stripRef, value)

  return (
    <CardTrack ref={stripRef} aria-orientation='vertical' {...props}>
      {children}
    </CardTrack>
  )
}

const SegmentedStrip = props => (
  <ScrollingStrip Track={ScrollingTrack} fadeColor={colors.white} {...props} />
)

const WindowStrip = props => (
  <ScrollingStrip Track={WindowTrack} fadeColor={colors.gray1} {...props} />
)

const TAB_LOOKS = {
  segmented: {
    Strip: SegmentedStrip,
    Tab: ContentSizedOption,
    moves: TAB_MOVES
  },
  window: { Strip: WindowStrip, Tab: WindowTab, moves: TAB_MOVES },
  cards: { Strip: CardStrip, Tab: CardTab, moves: RADIO_MOVES }
}

export const SegmentedControl = ({
  options,
  value,
  onChange,
  name,
  scrollable = false,
  wrap = false
}) => {
  const tabStop = tabStopOf(options, value)
  const Option = scrollable || wrap ? ContentSizedOption : SegmentedOption
  const Track = wrap ? WrappingTrack : SegmentedTrack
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
      <Track {...track}>{radios}</Track>
      )
}

export const SegmentedTabs = ({
  options,
  value,
  onChange,
  label,
  tabId = noId,
  panelId = noId,
  look = 'segmented',
  trackRef,
  onTabMouseDown
}) => {
  const tabStop = tabStopOf(options, value)
  const { Strip, Tab, moves } = TAB_LOOKS[look]

  return (
    <Strip
      value={value}
      trackRef={trackRef}
      role='tablist'
      aria-label={label}
      onKeyDown={event =>
        handleSegmentKeyDown({
          event,
          moves,
          options,
          value,
          onChange
        })}
    >
      {options.map(option => {
        const isActive = option.value === value
        return (
          <Tab
            key={option.value}
            id={tabId(option.value)}
            role='tab'
            aria-selected={isActive}
            aria-controls={panelId(option.value)}
            tabIndex={option.value === tabStop ? 0 : -1}
            $active={isActive}
            onMouseDown={onTabMouseDown}
            onClick={() => onChange(option.value)}
          >
            <SegmentLabel option={option} />
          </Tab>
        )
      })}
    </Strip>
  )
}

export const SegmentedLinks = ({ options, value, label, eventLocation }) => (
  <ScrollingStrip as='nav' value={value} aria-label={label}>
    {options.map(option => {
      const isActive = option.href === value
      return (
        <LinkOption
          key={option.href}
          to={option.href}
          aria-current={isActive ? 'page' : undefined}
          $active={isActive}
          data-event-location={eventLocation}
          data-event-name={option.href}
        >
          {option.label}
        </LinkOption>
      )
    })}
  </ScrollingStrip>
)
