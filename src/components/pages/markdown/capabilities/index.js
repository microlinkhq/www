import React, { useState, useRef } from 'react'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import Subhead from 'components/elements/Subhead'
import {
  DocumentViewer,
  countWords,
  estimateTokens,
  formatCompactNumber
} from '../shared'
import {
  ensureProtocol,
  stripForDisplay,
  stripHttps
} from 'helpers/browser-address'
import { SAVED_EXAMPLE } from '../saved-example'
import { useTimerRef } from '../use-timer-ref'
import { formatCompactNumberRound } from './format'
import { useIsSmallMobile } from './use-is-small-mobile'
import { useAnimatedCount } from './use-animated-count'
import { useFetchCapMarkdown } from './use-fetch-cap-markdown'
import { CapSourceBar } from './source-bar'
import { CapSplitPane } from './split-pane'
import { CapabilityList } from './capability-list'

export const Capabilities = () => {
  const [capUrl, setCapUrl] = useState(SAVED_EXAMPLE.url)
  const [capFocused, setCapFocused] = useState(false)
  const [capOutput, setCapOutput] = useState(SAVED_EXAMPLE)
  const [capLoading, setCapLoading] = useState(false)
  const [capHtmlLoading, setCapHtmlLoading] = useState(false)
  const [capError, setCapError] = useState(null)
  const capAbortRef = useRef(null)
  const capHtmlAbortRef = useRef(null)
  const capInputRef = useRef(null)
  const capSkipBlurRef = useRef(false)
  const capBlurTimerRef = useTimerRef()
  const capLastFetchedRef = useRef(SAVED_EXAMPLE.url)
  const [capHasInteracted, setCapHasInteracted] = useState(false)

  const isSmallMobile = useIsSmallMobile()
  const capFmt = isSmallMobile ? formatCompactNumberRound : formatCompactNumber

  const { markdown: capDisplayed, html: capHtmlDisplayed } = capOutput

  const capMdWords = countWords(capDisplayed)
  const capMdTokens = estimateTokens(capDisplayed)
  const capHtmlWords = countWords(capHtmlDisplayed)
  const capHtmlTokens = estimateTokens(capHtmlDisplayed)

  const animatedCapMdWords = useAnimatedCount(capMdWords)
  const animatedCapMdTokens = useAnimatedCount(capMdTokens)
  const animatedCapHtmlWords = useAnimatedCount(capHtmlWords)
  const animatedCapHtmlTokens = useAnimatedCount(capHtmlTokens)

  const fetchCapMarkdown = useFetchCapMarkdown({
    capAbortRef,
    capHtmlAbortRef,
    capLastFetchedRef,
    setCapLoading,
    setCapHtmlLoading,
    setCapError,
    setCapOutput
  })

  const capDisplayValue = capFocused
    ? stripHttps(capUrl)
    : stripForDisplay(capUrl)

  const discardCapDraft = () => {
    setCapUrl(capLastFetchedRef.current)
    setCapFocused(false)
  }

  const submitCapUrl = url => {
    const normalized = ensureProtocol(url)
    if (!normalized) return discardCapDraft()
    setCapFocused(false)
    setCapUrl(normalized)
    fetchCapMarkdown(normalized)
  }

  return (
    <Container
      id='capabilities'
      as='section'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        bg: 'pinky',
        px: [3, 3, 4, 5],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: STORY_LAYOUT.maxWidth,
          mx: 'auto',
          flexDirection: 'column',
          alignItems: 'center',
          gap: [4, 4, 5, 5]
        })}
      >
        <Subhead
          css={theme({
            textAlign: 'center',
            width: '100%'
          })}
        >
          Any web page to Markdown,
          <LineBreak />
          <span css={theme({ color: 'orange7' })}>one API call away</span>
        </Subhead>
        <Box
          as='figure'
          css={theme({
            width: ['100%', '100%', '85%', '80%'],
            display: 'inline-flex',
            flexDirection: 'column',
            position: 'relative',
            m: 0
          })}
        >
          <DocumentViewer
            onClick={e => {
              if (!e.target.closest('input')) setCapFocused(false)
            }}
          >
            <CapSourceBar
              capInputRef={capInputRef}
              capFocused={capFocused}
              capDisplayValue={capDisplayValue}
              capHasInteracted={capHasInteracted}
              setCapUrl={setCapUrl}
              setCapFocused={setCapFocused}
              setCapHasInteracted={setCapHasInteracted}
              capSkipBlurRef={capSkipBlurRef}
              capBlurTimerRef={capBlurTimerRef}
              capLastFetchedRef={capLastFetchedRef}
              discardCapDraft={discardCapDraft}
              submitCapUrl={submitCapUrl}
            />
            <CapSplitPane
              capDisplayed={capDisplayed}
              capHtmlDisplayed={capHtmlDisplayed}
              isSaved={capOutput === SAVED_EXAMPLE}
              capLoading={capLoading}
              capHtmlLoading={capHtmlLoading}
              capError={capError}
              setCapError={setCapError}
              capFmt={capFmt}
              animatedCapMdWords={animatedCapMdWords}
              animatedCapMdTokens={animatedCapMdTokens}
              animatedCapHtmlWords={animatedCapHtmlWords}
              animatedCapHtmlTokens={animatedCapHtmlTokens}
            />
          </DocumentViewer>
          <noscript>
            <figcaption style={{ display: 'none' }}>
              A demo that compares a page's HTML with its Markdown. It starts
              with a saved excerpt: one section of the page, with word and token
              counts for that section only. It is not a live API result.
            </figcaption>
          </noscript>
        </Box>
        <CapabilityList />
      </Flex>
    </Container>
  )
}
