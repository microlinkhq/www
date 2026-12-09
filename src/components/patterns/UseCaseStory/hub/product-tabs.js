import { colors, theme } from 'theme'
import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'

import {
  SegmentedOption,
  SegmentedTrack
} from 'components/elements/SegmentedControl/SegmentedControl'
import { FadeBackgroundHorizontalProvider } from 'components/elements/FadeBackground/FadeBackground'

import { prefersReducedMotion } from 'helpers/reduced-motion'

export const tabId = id => `use-cases-tab-${id}`

export const panelId = id => `use-cases-panel-${id}`

const TabStrip = styled(SegmentedTrack)`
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

const Tab = styled(SegmentedOption)`
  ${theme({ flex: 'none', whiteSpace: 'nowrap' })}
`

const NEXT_INDEX = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (index, count) => count - 1
}

const useRevealActiveTab = (stripRef, active) => {
  useEffect(() => {
    const strip = stripRef.current
    const tab = strip?.querySelector('[aria-selected="true"]')
    if (!tab || strip.scrollWidth <= strip.clientWidth) return

    strip.scrollTo({
      left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    })
  }, [stripRef, active])
}

export const ProductTabs = ({ groups, active, onSelect, label }) => {
  const stripRef = useRef(null)
  useRevealActiveTab(stripRef, active)

  const onKeyDown = event => {
    const toNext = NEXT_INDEX[event.key]
    if (!toNext) return

    event.preventDefault()
    const current = groups.findIndex(({ id }) => id === active)
    const next = toNext(current, groups.length)
    onSelect(groups[next].id)
    stripRef.current?.querySelectorAll('[role="tab"]')[next]?.focus()
  }

  return (
    <FadeBackgroundHorizontalProvider
      containerRef={stripRef}
      fadeColor={colors.white}
    >
      <TabStrip
        ref={stripRef}
        role='tablist'
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {groups.map(group => {
          const isActive = group.id === active

          return (
            <Tab
              key={group.id}
              id={tabId(group.id)}
              role='tab'
              aria-selected={isActive}
              aria-controls={panelId(group.id)}
              tabIndex={isActive ? 0 : -1}
              $active={isActive}
              onClick={() => onSelect(group.id)}
            >
              {group.label}
            </Tab>
          )
        })}
      </TabStrip>
    </FadeBackgroundHorizontalProvider>
  )
}
