import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { colors, space, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import Email from 'components/elements/Email'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import { nerdStatsSections } from 'components/patterns/NerdStats/NerdStats'
import ServerTiming from 'components/patterns/ServerTiming/ServerTiming'
import { timingBars } from './timing-bars'
import { CodeSnippets } from './CodeSnippets'
import {
  BROWSER_TAB,
  browserPanelId,
  browserTabId,
  browserViewId
} from 'helpers/browser-tabs'

const HEADER_LABEL_WIDTH = space[6]

const DetailsPanel = styled(Box)`
  ${theme({
    position: 'absolute',
    inset: 0,
    zIndex: 2,
    bg: 'white',
    overflowY: 'auto',
    overflowX: 'hidden',
    p: [3, 3, 4, 4]
  })};
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;

  &[hidden] {
    display: none;
  }

  & pre,
  & code {
    overflow-wrap: anywhere;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: -2px;
  }
`

const SectionTitle = styled(Text)`
  ${theme({
    fontFamily: 'mono',
    fontSize: 0,
    fontWeight: 'bold',
    color: 'black50',
    textTransform: 'uppercase',
    letterSpacing: 2,
    mb: 2
  })};
`

const HeaderRow = styled(Flex)`
  ${theme({
    gap: 3,
    py: 1,
    alignItems: 'baseline',
    fontFamily: 'mono',
    fontSize: 0,
    lineHeight: 2,
    borderBottom: 1,
    borderBottomColor: 'black05'
  })};
`

const HeaderLabel = styled('span')`
  ${theme({ color: 'black50', flexShrink: 0, width: HEADER_LABEL_WIDTH })};
`

const HeaderValue = styled('span')`
  ${theme({ color: 'black', minWidth: 0 })};
  word-break: break-all;
  font-variant-numeric: tabular-nums;
`

const HeadersView = ({ stats }) => (
  <Flex css={theme({ flexDirection: 'column', gap: 4 })}>
    {nerdStatsSections(stats).map(section => (
      <Box key={section.label}>
        <SectionTitle>{section.label}</SectionTitle>
        {section.entries.map(({ key, label, value }) => (
          <HeaderRow key={key}>
            <HeaderLabel>{label}</HeaderLabel>
            <HeaderValue>{value}</HeaderValue>
          </HeaderRow>
        ))}
      </Box>
    ))}
    <Text css={theme({ fontSize: 0, color: 'black50' })}>
      If you’re reading this, you’re our kind of people.{' '}
      <a href='mailto:hello@microlink.io'>
        Say hi at <Email>hello@microlink.io</Email>
      </a>
    </Text>
  </Flex>
)

const TimingView = ({ stats }) => <ServerTiming bars={timingBars(stats)} />

const DataView = ({ response }) => (
  <Code language='json' wrap>
    {response}
  </Code>
)

const Pending = ({ isLoading }) => (
  <Flex
    css={theme({
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center'
    })}
  >
    <Text css={theme({ fontSize: 0, color: 'black50' })}>
      {isLoading ? 'Loading the response…' : 'No response to show yet.'}
    </Text>
  </Flex>
)

const VIEWS = {
  code: {
    View: CodeSnippets,
    isReady: ({ snippets }) =>
      Boolean(snippets) && Object.keys(snippets).length > 0
  },
  data: {
    View: DataView,
    isReady: ({ response }) => Boolean(response)
  },
  headers: { View: HeadersView, isReady: ({ stats }) => Boolean(stats) },
  timing: {
    View: TimingView,
    isReady: ({ stats }) => timingBars(stats).length > 0
  }
}

const coveredSiblings = panel => {
  const covered = []
  let node = panel?.previousElementSibling
  while (node) {
    covered.push(node)
    node = node.previousElementSibling
  }
  return covered
}

const useInertUnder = (panelRef, isOpen) => {
  useEffect(() => {
    if (!isOpen) return
    const panel = panelRef.current
    let covered = []
    const cover = () => {
      covered = coveredSiblings(panel)
      covered.forEach(node => node.setAttribute('inert', ''))
    }
    cover()
    const observer = window.MutationObserver
      ? new window.MutationObserver(cover)
      : null
    observer?.observe(panel.parentNode, { childList: true })
    return () => {
      observer?.disconnect()
      covered.forEach(node => node.removeAttribute('inert'))
    }
  }, [panelRef, isOpen])
}

const useBrowserView = (panelRef, tabsId, isOpen) => {
  useEffect(() => {
    const view = panelRef.current?.parentNode
    if (!view) return
    view.setAttribute('id', browserViewId(tabsId))
    if (isOpen) return
    view.setAttribute('role', 'tabpanel')
    view.setAttribute('aria-labelledby', browserTabId(tabsId, BROWSER_TAB))
    return () => {
      view.removeAttribute('role')
      view.removeAttribute('aria-labelledby')
    }
  }, [panelRef, tabsId, isOpen])
}

const DetailsContent = ({ activeTab, isLoading, ...content }) => {
  const { View, isReady } = VIEWS[activeTab]
  return isReady(content)
    ? (
      <View {...content} />
      )
    : (
      <Pending isLoading={isLoading} />
      )
}

export const BrowserDetails = ({
  tabsId,
  activeTab,
  stats,
  snippets,
  response,
  isLoading
}) => {
  const panelRef = useRef(null)
  const isOpen = activeTab !== BROWSER_TAB
  useInertUnder(panelRef, isOpen)
  useBrowserView(panelRef, tabsId, isOpen)

  return (
    <DetailsPanel
      ref={panelRef}
      role='tabpanel'
      id={browserPanelId(tabsId)}
      aria-labelledby={isOpen ? browserTabId(tabsId, activeTab) : undefined}
      hidden={!isOpen}
      tabIndex={isOpen ? 0 : -1}
    >
      {isOpen && (
        <DetailsContent
          activeTab={activeTab}
          isLoading={isLoading}
          stats={stats}
          snippets={snippets}
          response={response}
        />
      )}
    </DetailsPanel>
  )
}
