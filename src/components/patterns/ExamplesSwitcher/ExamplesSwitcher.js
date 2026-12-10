import { breakpoints, colors, space, theme } from 'theme'
import React, { useRef, useState, useSyncExternalStore } from 'react'
import styled, { css } from 'styled-components'
import { ChevronDown, ChevronUp } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

import { EXAMPLE_DESCRIPTION_STYLE, EXAMPLE_TITLE_STYLE } from './styles'
import useScrollCues from './use-scroll-cues'
import useTabsHeight from './use-tabs-height'
import ExamplesSelect from './examples-select'

const PANEL_HEIGHT = CodeEditor.height.map(value =>
  value === '100%' ? '360px' : value
)
const DESKTOP_FROM = 2
const DESKTOP_MQ = `(min-width: ${breakpoints[1]})`
const BASE_ID = 'examples-switcher'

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

const ScrollCue = styled(Flex).attrs({
  'aria-hidden': true
})(
  theme({
    position: 'absolute',
    left: 0,
    right: 0,
    height: '56px',
    justifyContent: 'center',
    pointerEvents: 'none',
    color: 'black40'
  }),
  ({ $edge }) =>
    $edge === 'top'
      ? css`
        top: 0;
        align-items: flex-start;
        padding-top: ${space[2]};
        background-image: linear-gradient(
          to top,
          rgba(255, 255, 255, 0),
          ${colors.white} 72%
        );
      `
      : css`
        bottom: 0;
        align-items: flex-end;
        padding-bottom: ${space[2]};
        background-image: linear-gradient(
          to bottom,
          rgba(255, 255, 255, 0),
          ${colors.white} 72%
        );
      `
)

const EMPTY_PANELS = []

export const EXAMPLE_PANEL_ID = `${BASE_ID}-panel`
export const exampleTabId = index => `${BASE_ID}-tab-${index}`
const examplePanelId = () => EXAMPLE_PANEL_ID

const TABS_FRAME_STYLE = theme({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0
})

const CardText = styled(Box).attrs({ as: 'span' })(
  theme({ display: 'block', flex: 1, minWidth: 0 })
)

const CardTitle = styled(Text).attrs({ as: 'span' })(
  EXAMPLE_TITLE_STYLE,
  theme({ display: 'block', pb: 1 })
)

const CardDescription = styled(Text).attrs({ as: 'span' })(
  EXAMPLE_DESCRIPTION_STYLE
)

const ExampleLabel = ({ title, description }) => (
  <CardText>
    <CardTitle>{title}</CardTitle>
    <CardDescription>{description}</CardDescription>
  </CardText>
)

export const exampleOption = (panel, index) => ({
  value: index,
  label: <ExampleLabel title={panel.title} description={panel.description} />
})

const ExamplesSwitcher = ({
  panels = EMPTY_PANELS,
  language = 'js',
  visibleTabs
}) => {
  const listRef = useRef(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const isDesktop = useIsDesktop()
  const tabsHeight = useTabsHeight(listRef, panels, visibleTabs)
  const scrollCues = useScrollCues(listRef, panels)
  const activeIndex = panels.length
    ? Math.min(selectedIndex, panels.length - 1)
    : 0
  const active = panels[activeIndex]
  const panelHeight = PANEL_HEIGHT.map((value, index) =>
    index >= DESKTOP_FROM && tabsHeight ? tabsHeight : value
  )

  if (!panels.length || !active) return null

  return (
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: [
          'minmax(0, 1fr)',
          'minmax(0, 1fr)',
          'minmax(220px, 280px) minmax(0, 1fr)',
          'minmax(240px, 300px) minmax(0, 1fr)'
        ],
        gap: [3, 3, 4, 4],
        alignItems: ['start', 'start', 'stretch', 'stretch']
      })}
    >
      <ExamplesSelect
        panels={panels}
        activeIndex={activeIndex}
        onSelect={setSelectedIndex}
      />

      <Box
        css={theme({
          display: ['none', 'none', 'block', 'block'],
          position: 'relative',
          minWidth: 0,
          minHeight: 0,
          height: tabsHeight
        })}
      >
        <Box css={TABS_FRAME_STYLE}>
          <SegmentedTabs
            look='cards'
            label='Examples'
            options={panels.map(exampleOption)}
            value={activeIndex}
            onChange={setSelectedIndex}
            tabId={exampleTabId}
            panelId={examplePanelId}
            trackRef={listRef}
          />
        </Box>
        {scrollCues.up && (
          <ScrollCue $edge='top'>
            <ChevronUp size={18} strokeWidth={2.25} />
          </ScrollCue>
        )}
        {scrollCues.down && (
          <ScrollCue $edge='bottom'>
            <ChevronDown size={18} strokeWidth={2.25} />
          </ScrollCue>
        )}
      </Box>
      <Box
        role={isDesktop ? 'tabpanel' : 'region'}
        id={EXAMPLE_PANEL_ID}
        aria-labelledby={isDesktop ? exampleTabId(activeIndex) : undefined}
        aria-label={active.title}
        css={theme({
          minWidth: 0,
          width: '100%',
          height: panelHeight,
          minHeight: panelHeight
        })}
      >
        <CodeEditor
          title={active.title}
          language={active.language || language}
          css={theme({
            width: '100%',
            height: '100%',
            maxHeight: '100%'
          })}
        >
          {active.snippet}
        </CodeEditor>
      </Box>
    </Box>
  )
}

export default ExamplesSwitcher
