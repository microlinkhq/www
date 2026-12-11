import { breakpoints, colors, theme, touchTargets, transition } from 'theme'
import React, { useState, useSyncExternalStore } from 'react'
import styled, { css } from 'styled-components'
import { ChevronDown } from 'lucide-react'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

import {
  EXAMPLE_TITLE_STYLE,
  SECONDARY_FOCUS_RING
} from 'components/patterns/ExamplesSwitcher/styles'

const DESKTOP_MQ = `(min-width: ${breakpoints[1]})`
const DESCRIPTION_LINES = 2

const subscribeDesktop = onStoreChange => {
  const media = window.matchMedia(DESKTOP_MQ)
  media.addEventListener('change', onStoreChange)
  return () => media.removeEventListener('change', onStoreChange)
}

const getDesktopSnapshot = () => window.matchMedia(DESKTOP_MQ).matches
const getDesktopServerSnapshot = () => false

const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  )

const TabIcon = styled(Flex)
  .withConfig({
    shouldForwardProp: prop => !['$active'].includes(prop)
  })
  .attrs({ as: 'span' })(
    ({ $active }) =>
      theme({
        width: '32px',
        height: '32px',
        borderRadius: 2,
        bg: $active ? 'secondary' : 'pinky',
        color: $active ? 'white' : 'secondary',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }),
    css`
    transition: background-color ${transition.medium},
      color ${transition.medium};

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  `
  )

const TabTitle = styled(Text).attrs({ as: 'span' })(EXAMPLE_TITLE_STYLE)

export const useCaseTabId = (baseId, index) => `${baseId}-tab-${index}`
export const useCasePanelId = baseId => `${baseId}-panel`

export const useCaseOptions = (panels, activeIndex) =>
  panels.map((panel, index) => {
    const Icon = panel.icon
    return {
      value: index,
      icon: Icon && (
        <TabIcon aria-hidden='true' $active={index === activeIndex}>
          <Icon size={16} />
        </TabIcon>
      ),
      label: <TabTitle>{panel.title}</TabTitle>
    }
  })

const PanelDescription = styled(Text)(
  theme({
    fontFamily: 'sans',
    fontSize: [1, 1, 2, 2],
    lineHeight: 2,
    color: 'black80',
    pb: 3
  }),
  css`
    display: -webkit-box;
    -webkit-line-clamp: ${DESCRIPTION_LINES};
    -webkit-box-orient: vertical;
    overflow: hidden;
  `
)

const MobileSelect = styled.select(
  EXAMPLE_TITLE_STYLE,
  theme({
    appearance: 'none',
    cursor: 'pointer',
    touchAction: 'manipulation',
    width: '100%',
    bg: 'pinkest',
    color: 'black',
    border: 0,
    borderRadius: 0,
    boxShadow: 'none',
    minHeight: touchTargets.minHeight,
    p: 0,
    pr: 4,
    m: 0
  }),
  css`
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      ${SECONDARY_FOCUS_RING}
    }
  `
)

const UseCaseSwitcher = ({
  baseId,
  panels,
  language = 'js',
  selectLabel = 'Choose a use case',
  tablistLabel = 'Use cases'
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const isDesktop = useIsDesktop()
  const activeIndex = panels.length
    ? Math.min(selectedIndex, panels.length - 1)
    : 0
  const active = panels[activeIndex]

  if (!panels.length || !active) return null

  return (
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: [
          'minmax(0, 1fr)',
          'minmax(0, 1fr)',
          'minmax(220px, 260px) minmax(0, 1fr)',
          'minmax(240px, 280px) minmax(0, 1fr)'
        ],
        gap: [3, 3, 4, 4]
      })}
    >
      <Box
        css={theme({
          display: ['block', 'block', 'none', 'none'],
          minWidth: 0,
          bg: 'pinkest',
          border: 1,
          borderColor: 'secondary',
          borderRadius: 3,
          boxShadow: `inset 0 0 0 1px ${colors.secondary}`,
          p: 3
        })}
      >
        <Box css={theme({ position: 'relative' })}>
          <MobileSelect
            aria-label={selectLabel}
            value={activeIndex}
            onChange={event => setSelectedIndex(Number(event.target.value))}
          >
            {panels.map((panel, index) => (
              <option key={panel.id} value={index}>
                {panel.title}
              </option>
            ))}
          </MobileSelect>
          <Flex
            aria-hidden='true'
            css={theme({
              display: 'flex',
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              alignItems: 'center',
              color: 'black',
              pointerEvents: 'none'
            })}
          >
            <ChevronDown size={18} strokeWidth={2.25} />
          </Flex>
        </Box>
      </Box>

      <Box
        css={theme({
          display: ['none', 'none', 'block', 'block'],
          minWidth: 0
        })}
      >
        <SegmentedTabs
          look='cards'
          label={tablistLabel}
          options={useCaseOptions(panels, activeIndex)}
          value={activeIndex}
          onChange={setSelectedIndex}
          tabId={index => useCaseTabId(baseId, index)}
          panelId={() => useCasePanelId(baseId)}
        />
      </Box>

      <Box
        role={isDesktop ? 'tabpanel' : 'region'}
        id={useCasePanelId(baseId)}
        aria-labelledby={
          isDesktop ? useCaseTabId(baseId, activeIndex) : undefined
        }
        aria-label={active.title}
        css={theme({
          minWidth: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column'
        })}
      >
        {active.description && (
          <PanelDescription aria-live='polite'>
            {active.description}
          </PanelDescription>
        )}
        <CodeEditor
          key={active.id}
          title={active.title}
          language={active.language || language}
          css={theme({
            width: '100%',
            flex: 1,
            minHeight: '320px'
          })}
        >
          {active.snippet}
        </CodeEditor>
      </Box>
    </Box>
  )
}

export default UseCaseSwitcher
