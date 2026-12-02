import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'
import { borders, colors, theme, shadows } from 'theme'
import Box from 'components/elements/Box'
import { useAttractPulse } from 'components/hook/use-attract-pulse'
import { useSavedResult } from 'components/hook/use-saved-result'
import { useDemoUi } from 'components/hook/use-demo-ui'
import { SAVED_EXAMPLE } from '../saved-example'
import { stripProtocol } from 'helpers/strip-protocol'
import { ensureProtocol, stripForDisplay } from '../hero/url'
import { addToHistory, DEFAULT_HISTORY, MAX_HISTORY } from '../hero/history'
import { Footer } from '../hero/footer'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { Viewport } from '../hero/viewport'
import { useFetchPdf } from '../hero/use-fetch-pdf'

const BrowserWindow = styled('div')`
  ${theme({
    borderRadius: 5,
    bg: 'white',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    position: 'relative'
  })};
  border: ${borders[1]} ${colors.black05};
  box-shadow: ${shadows[3]};

  &:hover:not(:has(.pdf-api-bar:hover)) .address-bar {
    background: ${colors.gray1};
    border-color: ${colors.black10};
    box-shadow: none;

    input {
      color: ${colors.gray8};
    }
  }
`

const PdfDemo = () => {
  const [inputUrl, setInputUrl] = useState(SAVED_EXAMPLE.url)
  const [history, setHistory] = useState(DEFAULT_HISTORY)
  const inputRef = useRef(null)
  const [pdfSrc, setPdfSrc] = useState(SAVED_EXAMPLE.pdfUrl)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [navStack, setNavStack] = useState([SAVED_EXAMPLE.url])
  const [navIndex, setNavIndex] = useState(0)
  const {
    isGlowing,
    isAttractMode,
    isPulsing,
    isFocused,
    hasInteracted,
    setIsGlowing,
    setIsAttractMode,
    setIsPulsing,
    setIsFocused,
    setHasInteracted
  } = useDemoUi()
  const abortRef = useRef(null)
  const hasPdfRef = useRef(false)
  const skipBlurRef = useRef(false)
  const imgKeyRef = useRef(0)
  const awaitingSrcRef = useRef(null)

  const { isSaved, setFromResult } = useSavedResult(setPdfSrc)

  const fetchPdf = useFetchPdf({
    abortRef,
    hasPdfRef,
    imgKeyRef,
    awaitingSrcRef,
    setIsLoading,
    setError,
    setPdfSrc: setFromResult
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  useAttractPulse({ hasInteracted, setIsGlowing, setIsPulsing })

  const apiUrl = `https://api.microlink.io?pdf&url=${encodeURIComponent(
    inputUrl
  )}`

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
    setIsAttractMode(false)
    setIsPulsing(false)
    setHasInteracted(true)
  }

  const handleFocus = () => {
    skipBlurRef.current = false
    setIsFocused(true)
    stopAttract()
  }

  const submitUrl = url => {
    const normalized = ensureProtocol(url)
    setIsFocused(false)
    if (!normalized) return
    const newStack = [...navStack.slice(0, navIndex + 1), normalized].slice(
      -MAX_HISTORY
    )
    const newIndex = newStack.length - 1
    setInputUrl(normalized)
    setHistory(h => addToHistory(h, normalized))
    setNavStack(newStack)
    setNavIndex(newIndex)
    fetchPdf(normalized, { track: true })
  }

  const handleBack = () => {
    if (navIndex === 0) return
    skipBlurRef.current = true
    stopAttract()
    const newIndex = navIndex - 1
    const url = navStack[newIndex]
    setNavIndex(newIndex)
    setInputUrl(url)
    fetchPdf(url)
  }

  const handleForward = () => {
    if (navIndex >= navStack.length - 1) return
    skipBlurRef.current = true
    stopAttract()
    const newIndex = navIndex + 1
    const url = navStack[newIndex]
    setNavIndex(newIndex)
    setInputUrl(url)
    fetchPdf(url)
  }

  const handleBlur = e => {
    const value = e.target.value
    setTimeout(() => {
      if (skipBlurRef.current) {
        skipBlurRef.current = false
        return
      }
      const normalized = ensureProtocol(value)
      if (normalized && normalized !== navStack[navIndex]) {
        submitUrl(normalized)
      } else {
        setInputUrl(normalized)
        setIsFocused(false)
      }
    }, 150)
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      skipBlurRef.current = true
      e.target.blur()
      submitUrl(e.target.value)
    }
    if (e.key === 'Escape') {
      skipBlurRef.current = true
      e.target.blur()
      setIsFocused(false)
    }
  }

  const handleHistoryClick = url => {
    skipBlurRef.current = true
    stopAttract()
    inputRef.current?.blur()
    submitUrl(url)
  }

  return (
    <Box
      css={theme({
        display: 'flex',
        flexDirection: 'column',
        maxWidth: ['100%', '95%', '85%', '100%'],
        width: ['100%', '95%', '85%', '100%'],
        minWidth: 0,
        position: 'relative'
      })}
    >
      <BrowserWindow
        onClick={e => {
          if (
            !e.target.closest('input') &&
            !e.target.closest('[role="listbox"]') &&
            !e.target.closest('.pdf-api-bar')
          ) {
            setIsFocused(false)
          }
        }}
      >
        <BrowserToolbar
          navIndex={navIndex}
          navStack={navStack}
          handleBack={handleBack}
          handleForward={handleForward}
          ui={{
            isGlowing,
            isAttractMode,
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
        />
        <Viewport
          pdfSrc={pdfSrc}
          isSaved={isSaved}
          imgKeyRef={imgKeyRef}
          awaitingSrcRef={awaitingSrcRef}
          setIsLoading={setIsLoading}
          isLoading={isLoading}
          error={error}
          setError={setError}
        />
        <Footer apiUrl={apiUrl} inputUrl={inputUrl} />
      </BrowserWindow>
    </Box>
  )
}

export default PdfDemo
