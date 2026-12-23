import { trackEvent } from 'helpers/gtag'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import styled from 'styled-components'
import microlink from 'helpers/microlink'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { useLocalStorage } from 'components/hook/use-local-storage'
import { normalizeApiError } from 'helpers/api-error'
import { buildLocalEmbedResponse } from 'helpers/embed-providers'
import { useForcedError } from 'components/hook/use-forced-error'
import { DEFAULT_CONFIG, isSameConfig } from 'helpers/link-card'

import { Omnibar } from './tool/omnibar'
import { ResultArea } from './tool/result-area'

const LOCAL_STORAGE_KEY = 'embed-url-card-config'

const ResultsExpandWrapper = styled(Box).withConfig({
  shouldForwardProp: prop => !['$expanded'].includes(prop)
})`
  display: grid;
  transition: grid-template-rows 500ms cubic-bezier(0.4, 0, 0.2, 1);
  grid-template-rows: ${({ $expanded }) => ($expanded ? '1fr' : '0fr')};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const ResultsExpandInner = styled(Box)`
  overflow: hidden;
  min-height: 0;
`

export const EmbedTool = ({
  initialUrl = '',
  exampleUrls,
  placeholder,
  provider = 'main'
} = {}) => {
  const [url, setUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [data, setData] = useState(null)
  const [requestError, setError] = useState(null)
  const error = useForcedError(requestError)
  const lastUrlRef = useRef('')
  const [config, setConfigInternal] = useState(DEFAULT_CONFIG)
  const [storedConfig, setStoredConfig] = useLocalStorage(
    LOCAL_STORAGE_KEY,
    null
  )
  const hydratedRef = useRef(false)
  const userChangedConfigRef = useRef(false)
  const requestIdRef = useRef(0)

  useEffect(() => {
    if (hydratedRef.current) return
    if (storedConfig == null) return
    hydratedRef.current = true
    if (!isSameConfig(storedConfig, DEFAULT_CONFIG)) {
      setConfigInternal(storedConfig)
    }
  }, [storedConfig])

  const setConfig = useCallback(updater => {
    userChangedConfigRef.current = true
    setConfigInternal(updater)
  }, [])

  useEffect(() => {
    if (!userChangedConfigRef.current) return
    setStoredConfig(config)
  }, [config, setStoredConfig])

  const executeSubmit = useCallback(
    async nextUrl => {
      trackEvent('embed convert', { provider })
      const requestId = ++requestIdRef.current
      setIsLoading(true)
      setError(null)
      setData(null)
      lastUrlRef.current = nextUrl

      try {
        const localFallback = buildLocalEmbedResponse(nextUrl)
        if (localFallback) {
          if (requestId !== requestIdRef.current) return
          setData(localFallback)
          return
        }

        const response = await microlink.request(nextUrl, {
          iframe: true,
          audio: true,
          video: true
        })
        if (requestId !== requestIdRef.current) return
        setData(response.data || null)
      } catch (err) {
        if (requestId !== requestIdRef.current) return
        setError(normalizeApiError.fromMql(err, 'Failed to fetch embed.'))
      } finally {
        if (requestId === requestIdRef.current) setIsLoading(false)
      }
    },
    [provider]
  )

  const handleSubmit = useCallback(
    next => {
      executeSubmit(next)
    },
    [executeSubmit]
  )

  const handleRetry = useCallback(() => {
    if (lastUrlRef.current) executeSubmit(lastUrlRef.current)
  }, [executeSubmit])

  const handleResetConfig = useCallback(() => {
    userChangedConfigRef.current = false
    setConfigInternal(DEFAULT_CONFIG)
    setStoredConfig(null)
  }, [setStoredConfig])

  const hasContent = !!(data || error || isLoading)
  const hasSavedPreset =
    storedConfig != null && !isSameConfig(storedConfig, DEFAULT_CONFIG)

  return (
    <Container
      as='section'
      id='tool'
      css={theme({
        px: ['16px', '25px'],
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          gap: [4, 4, 5, 5],
          width: '100%'
        })}
      >
        <Omnibar
          url={url}
          setUrl={setUrl}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          exampleUrls={initialUrl ? [] : exampleUrls}
          example={initialUrl || undefined}
        />

        <Box css={{ width: '100%' }}>
          <ResultsExpandWrapper $expanded={hasContent}>
            <ResultsExpandInner>
              <ResultArea
                isLoading={isLoading}
                error={error}
                data={data}
                onRetry={handleRetry}
                config={config}
                setConfig={setConfig}
                onReset={handleResetConfig}
                hasSavedPreset={hasSavedPreset}
                provider={provider}
              />
            </ResultsExpandInner>
          </ResultsExpandWrapper>
        </Box>
      </Flex>
    </Container>
  )
}
