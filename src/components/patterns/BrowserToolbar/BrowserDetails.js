import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import { colors, space, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import { ResponseHeaders } from 'components/patterns/ResponseHeaders/ResponseHeaders'
import { headerRows } from 'helpers/response-headers'
import ServerTiming from 'components/patterns/ServerTiming/ServerTiming'
import { DOCK_CLEARANCE } from './chrome'
import { timingBars } from './timing-bars'
import { CodeSnippets } from './CodeSnippets'
import {
  BROWSER_TAB,
  browserPanelId,
  browserTabId,
  browserViewId
} from 'helpers/browser-tabs'

const DetailsPanel = styled(Box)`
  ${theme({
    position: 'absolute',
    inset: 0,
    zIndex: 2,
    bg: 'white',
    overflowY: 'auto',
    overflowX: 'hidden',
    p: [3, 3, 4, 4],
    pb: [
      `calc(${space[3]} + ${DOCK_CLEARANCE})`,
      `calc(${space[3]} + ${DOCK_CLEARANCE})`,
      `calc(${space[4]} + ${DOCK_CLEARANCE})`,
      `calc(${space[4]} + ${DOCK_CLEARANCE})`
    ]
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

const HeadersView = ({ headers }) => (
  <Box css={theme({ pt: 2, px: 3, pb: 3 })}>
    <ResponseHeaders rows={headerRows(headers)} />
  </Box>
)

const TimingView = ({ headers }) => <ServerTiming bars={timingBars(headers)} />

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

const PromptView = ({ prompt }) => (
  <Code language='text' wrap>
    {prompt}
  </Code>
)

const VIEWS = {
  prompt: { View: PromptView, isReady: ({ prompt }) => Boolean(prompt) },
  code: {
    View: CodeSnippets,
    isReady: ({ snippets }) =>
      Boolean(snippets) && Object.keys(snippets).length > 0
  },
  data: {
    View: DataView,
    isReady: ({ response }) => Boolean(response)
  },
  headers: { View: HeadersView, isReady: ({ headers }) => Boolean(headers) },
  timing: { View: TimingView, isReady: ({ headers }) => Boolean(headers) }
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
  headers,
  snippets,
  prompt,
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
          headers={headers}
          snippets={snippets}
          prompt={prompt}
          response={response}
        />
      )}
    </DetailsPanel>
  )
}
