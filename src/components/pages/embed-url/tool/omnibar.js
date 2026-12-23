import { colors, theme } from 'theme'
import React, { useState, useCallback } from 'react'
import isUrl from 'is-url-http/lightweight'
import prependHttp from 'prepend-http'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import Text from 'components/elements/Text'

import { MobileHiddenInline } from './result-shell'

const ExampleUrlText = styled(Box).attrs({ as: 'span' })`
  ${theme({
    fontFamily: 'sans',
    fontSize: 0,
    color: 'black60'
  })}
  text-decoration: underline;
  text-decoration-color: ${colors.black10};
  text-underline-offset: 2px;
`

export const EXAMPLE_URLS = [
  { url: 'youtube.com' },
  { url: 'tiktok.com' },
  { url: 'twitter.com' },
  { url: 'spotify.com', hideOnMobile: true },
  { url: 'facebook.com', hideOnMobile: true }
]

const normalizeUrl = rawUrl => {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  return prependHttp(trimmed)
}

export const Omnibar = ({
  url,
  setUrl,
  onSubmit,
  isLoading,
  exampleUrls = EXAMPLE_URLS,
  example: exampleProp
}) => {
  const [urlError, setUrlError] = useState('')

  const handleUrlChange = useCallback(
    e => {
      setUrl(e.target.value)
      setUrlError(prev => (prev ? '' : prev))
    },
    [setUrl]
  )

  const handleSubmit = useCallback(
    nextValue => {
      const raw = typeof nextValue === 'string' ? nextValue : url
      const next = normalizeUrl(raw)
      if (!next || !isUrl(next)) {
        setUrlError('Please enter a valid URL (e.g., example.com)')
        return
      }
      setUrl(next)
      setUrlError('')
      onSubmit(next)
    },
    [url, setUrl, onSubmit]
  )

  return (
    <Box css={{ width: '100%' }}>
      <Flex css={{ justifyContent: 'center' }}>
        <Input
          label='URL'
          id='embed-url'
          autoFocus
          type='url'
          inputMode='url'
          autoComplete='url'
          example={exampleProp || 'youtube.com/watch?v=dQw4w9WgXcQ'}
          value={url}
          onChange={handleUrlChange}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (!isLoading) handleSubmit()
            }
          }}
          aria-describedby={urlError ? 'embed-url-error' : undefined}
          aria-invalid={!!urlError}
          labelCss={{ width: URL_FIELD_WIDTH, minWidth: 0, flexShrink: 1 }}
        />
        <Button
          type='button'
          onClick={() => handleSubmit()}
          loading={isLoading}
          css={theme({ ml: 2, flexShrink: 0 })}
        >
          Preview
        </Button>
      </Flex>
      {urlError
        ? (
          <Text
            id='embed-url-error'
            role='alert'
            css={theme({
              color: 'fullscreen',
              fontSize: 0,
              pt: 1,
              textAlign: 'center'
            })}
          >
            {urlError}
          </Text>
          )
        : !url.trim() && exampleUrls.length > 0
            ? (
              <Text
                css={theme({
                  fontFamily: 'sans',
                  color: 'black60',
                  fontSize: 0,
                  pt: 2,
                  textAlign: 'center'
                })}
              >
                <Box as='span' css={{ marginRight: 4 }}>
                  Try:
                </Box>
                {exampleUrls.map(({ url: example, hideOnMobile }, i) => {
                  const Wrapper = hideOnMobile ? MobileHiddenInline : React.Fragment
                  return (
                    <Wrapper key={example}>
                      {i > 0 && (
                        <Box
                          as='span'
                          aria-hidden='true'
                          css={{
                            marginLeft: 6,
                            marginRight: 6,
                            color: colors.black30
                          }}
                        >
                          ·
                        </Box>
                      )}
                      <ExampleUrlText>{example}</ExampleUrlText>
                    </Wrapper>
                  )
                })}
              </Text>
              )
            : null}
    </Box>
  )
}
