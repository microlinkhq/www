import React, { useRef, useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { useDemoUi } from 'components/hook/use-demo-ui'
import {
  DocumentViewer,
  ensureProtocol,
  stripForDisplay,
  stripProtocol,
  HERO_LAYOUT
} from '../shared'
import { SAVED_EXAMPLE } from '../saved-example'
import { useTimerRef } from '../use-timer-ref'
import { addToHistory, MAX_HISTORY } from './history'
import { Footer } from './footer'
import { HeroIntro } from './intro'
import { SourceToolbar } from './source-toolbar'
import { Viewport } from './viewport'
import { useAttractPulse } from 'components/hook/use-attract-pulse'
import { useFetchMarkdown } from './use-fetch-markdown'
import { useStreamedContent } from './use-streamed-content'

const DEFAULT_HISTORY = [
  SAVED_EXAMPLE.url,
  'https://microlink.io',
  'https://unavatar.io',
  'https://stripe.com'
]

export const Hero = function Hero ({
  onRequestTiming,
  heroLayout = HERO_LAYOUT
}) {
  const [inputUrl, setInputUrl] = useState(SAVED_EXAMPLE.url)
  const [history, setHistory] = useState(DEFAULT_HISTORY)
  const inputRef = useRef(null)
  const [output, setOutput] = useState(SAVED_EXAMPLE)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [navStack, setNavStack] = useState([SAVED_EXAMPLE.url])
  const [navIndex, setNavIndex] = useState(0)
  const {
    isGlowing,
    isPulsing,
    isFocused,
    hasInteracted,
    showNerdStats,
    setIsGlowing,
    setIsPulsing,
    setIsFocused,
    setHasInteracted,
    setShowNerdStats
  } = useDemoUi()
  const abortRef = useRef(null)
  const skipBlurRef = useRef(false)
  const blurTimerRef = useTimerRef()
  const isSaved = output === SAVED_EXAMPLE

  const { displayedContent } = useStreamedContent(output.markdown)

  const fetchMarkdown = useFetchMarkdown({
    onRequestTiming,
    abortRef,
    setIsLoading,
    setError,
    setOutput
  })

  useAttractPulse({ hasInteracted, setIsGlowing, setIsPulsing })

  const apiUrl = `https://markdown.microlink.io/${stripProtocol(inputUrl)}`

  const displayValue = isFocused
    ? stripProtocol(inputUrl)
    : stripForDisplay(inputUrl)

  const handleChange = e => {
    setInputUrl(ensureProtocol(stripProtocol(e.target.value)))
    stopAttract()
  }

  const handlePaste = e => {
    const pastedText = e.clipboardData?.getData('text') ?? ''
    const trimmedText = pastedText.trim()
    const strippedText = stripProtocol(trimmedText)

    if (strippedText === trimmedText) return

    e.preventDefault()
    const inputEl = e.currentTarget
    const start = inputEl.selectionStart ?? inputEl.value.length
    const end = inputEl.selectionEnd ?? inputEl.value.length
    const nextValue =
      inputEl.value.slice(0, start) + strippedText + inputEl.value.slice(end)

    setInputUrl(ensureProtocol(stripProtocol(nextValue)))
    stopAttract()

    setTimeout(() => {
      const cursorPosition = start + strippedText.length
      inputEl.setSelectionRange(cursorPosition, cursorPosition)
    }, 0)
  }

  const stopAttract = () => {
    setIsGlowing(false)
    setIsPulsing(false)
    setHasInteracted(true)
  }

  const leaveField = () => {
    skipBlurRef.current = true
    inputRef.current?.blur()
    setIsFocused(false)
  }

  const handleFocus = () => {
    clearTimeout(blurTimerRef.current)
    skipBlurRef.current = false
    setIsFocused(true)
    stopAttract()
  }

  const discardDraft = () => {
    setInputUrl(navStack[navIndex])
    setIsFocused(false)
  }

  const submitUrl = url => {
    const normalized = ensureProtocol(url)
    if (!normalized) return discardDraft()
    setIsFocused(false)
    const newStack = [...navStack.slice(0, navIndex + 1), normalized].slice(
      -MAX_HISTORY
    )
    const newIndex = newStack.length - 1
    setInputUrl(normalized)
    setShowNerdStats(false)
    setHistory(h => addToHistory(h, normalized))
    setNavStack(newStack)
    setNavIndex(newIndex)
    fetchMarkdown(normalized, { track: true })
  }

  const handleBack = () => {
    if (navIndex === 0) return
    leaveField()
    stopAttract()
    const newIndex = navIndex - 1
    const url = navStack[newIndex]
    setNavIndex(newIndex)
    setInputUrl(url)
    setShowNerdStats(false)
    fetchMarkdown(url)
  }

  const handleForward = () => {
    if (navIndex >= navStack.length - 1) return
    leaveField()
    stopAttract()
    const newIndex = navIndex + 1
    const url = navStack[newIndex]
    setNavIndex(newIndex)
    setInputUrl(url)
    setShowNerdStats(false)
    fetchMarkdown(url)
  }

  const handleBlur = e => {
    const value = e.target.value
    blurTimerRef.current = setTimeout(() => {
      if (skipBlurRef.current) {
        skipBlurRef.current = false
        return
      }
      const normalized = ensureProtocol(value)
      if (normalized && normalized !== navStack[navIndex]) {
        submitUrl(normalized)
      } else {
        discardDraft()
      }
    }, 150)
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      leaveField()
      submitUrl(e.target.value)
    }
    if (e.key === 'Escape') {
      leaveField()
      discardDraft()
    }
  }

  const handleHistoryClick = url => {
    leaveField()
    stopAttract()
    submitUrl(url)
  }

  const handleNerdClick = () => {
    leaveField()
    stopAttract()

    const draft = ensureProtocol(inputUrl)
    if (draft && draft !== navStack[navIndex]) {
      submitUrl(draft)
    } else {
      discardDraft()
      if (!showNerdStats && !output.nerdStats && !isLoading) {
        fetchMarkdown(navStack[navIndex])
      }
    }

    setShowNerdStats(!showNerdStats)
  }

  return (
    <Flex
      id='hero'
      as='section'
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        pt: [3, 3, 1, 0],
        pb: [4, 4, 5, 5],
        px: [2, 3, 4, 5]
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: heroLayout.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: heroLayout.gap
        })}
      >
        <HeroIntro heroLayout={heroLayout} />
        <Flex
          css={theme({
            width: ['100%', '100%', '100%', heroLayout.mainWidth],
            minWidth: '0',
            pt: [4, 4, 5, 0],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          })}
        >
          <Box
            css={theme({
              display: 'inline-flex',
              flexDirection: 'column',
              maxWidth: ['100%', '95%', '85%', '100%'],
              width: ['100%', '95%', '85%', '100%'],
              position: 'relative'
            })}
          >
            <DocumentViewer
              onClick={e => {
                if (
                  !e.target.closest('input') &&
                  !e.target.closest('[role="listbox"]') &&
                  !e.target.closest('.document-footer')
                ) {
                  setIsFocused(false)
                }
              }}
            >
              <SourceToolbar
                navIndex={navIndex}
                navStack={navStack}
                handleBack={handleBack}
                handleForward={handleForward}
                ui={{
                  isGlowing,
                  isPulsing,
                  isFocused,
                  hasInteracted
                }}
                inputRef={inputRef}
                displayValue={displayValue}
                handleChange={handleChange}
                handlePaste={handlePaste}
                handleFocus={handleFocus}
                handleBlur={handleBlur}
                handleKeyDown={handleKeyDown}
                history={history}
                handleHistoryClick={handleHistoryClick}
                showNerdStats={showNerdStats}
                handleNerdClick={handleNerdClick}
              />
              <Viewport
                displayedContent={displayedContent}
                isSaved={isSaved}
                isLoading={isLoading}
                showNerdStats={showNerdStats}
                nerdStats={output.nerdStats}
                nerdQuery={output.nerdQuery}
                nerdResponse={output.nerdResponse}
                error={error}
                setError={setError}
              />
              <Footer
                apiUrl={apiUrl}
                displayedContent={displayedContent}
                isSaved={isSaved}
              />
            </DocumentViewer>
          </Box>
        </Flex>
      </Flex>
    </Flex>
  )
}
