import React, { useEffect, useMemo, useRef, useState } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useSavedResult } from 'components/hook/use-saved-result'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'
import { Viewport } from './viewport'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { screenshotSnippets, useFetchScreenshot } from './use-fetch-screenshot'

const FIRST_URL = 'https://apple.com'
const FIRST_IMAGE_URL = 'https://cdn.microlink.io/www/apple.png'

const DEFAULT_HISTORY = [
  'https://apple.com',
  'https://microlink.io',
  'https://unavatar.io'
]

const ScreenshotDemo = ({ onRequestTiming, alt = 'Website screenshot' }) => {
  const [screenshotSrc, setScreenshotSrc] = useState(FIRST_IMAGE_URL)
  const [imgKey, setImgKey] = useState(0)
  const [imgVisible, setImgVisible] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const [nerdResponse, setNerdResponse] = useState(null)
  const abortRef = useRef(null)
  const hasImageRef = useRef(false)
  const awaitingSrcRef = useRef(null)
  const errorModalRef = useRef(null)

  const { isSaved, setFromResult } = useSavedResult(setScreenshotSrc)

  const fetchScreenshot = useFetchScreenshot({
    onRequestTiming,
    abortRef,
    setIsLoading,
    setError,
    setNerdStats,
    setNerdResponse,
    setScreenshotSrc: setFromResult,
    awaitingSrcRef,
    setImgKey,
    setImgVisible
  })

  useEffect(() => () => abortRef.current?.abort(), [])

  useErrorModalFocus({ error, setError, errorModalRef })

  const browser = useBrowserNavigation({
    firstUrl: FIRST_URL,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchScreenshot,
    hasNerdStats: Boolean(nerdStats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => screenshotSnippets(browser.currentUrl),
    [browser.currentUrl]
  )
  const prompt = agentUrlPrompt('screenshot', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?screenshot&url=${encodeURIComponent(
    browser.currentUrl
  )}`

  return (
    <Box
      css={theme({
        display: 'inline-flex',
        flexDirection: 'column',
        maxWidth: ['100%', '95%', '85%', '100%'],
        width: ['100%', '95%', '85%', '100%'],
        position: 'relative'
      })}
    >
      <BrowserWindow onClick={browser.handleWindowClick}>
        <BrowserToolbar
          {...browser.toolbar}
          apiUrl={apiUrl}
          content={{
            headers: nerdStats,
            snippets,
            prompt,
            response: nerdResponse
          }}
        />
        <Viewport
          alt={alt}
          imgKey={imgKey}
          screenshotSrc={screenshotSrc}
          imgVisible={imgVisible}
          setImgVisible={setImgVisible}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          hasImageRef={hasImageRef}
          awaitingSrcRef={awaitingSrcRef}
          isSaved={isSaved}
          details={browser.details}
          nerdStats={nerdStats}
          snippets={snippets}
          prompt={prompt}
          nerdResponse={nerdResponse}
          error={error}
          setError={setError}
          errorModalRef={errorModalRef}
        />
      </BrowserWindow>
    </Box>
  )
}

export default ScreenshotDemo
