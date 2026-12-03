import React, { useCallback, useState } from 'react'
import { theme } from 'theme'
import { Film, ShieldCheck, Zap } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { trackEvent } from 'helpers/gtag'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { VideoResult, resultStatus } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { useVideoDownloaderState } from './use-video-downloader-state'

const HIGHLIGHTS = [
  { Icon: Film, label: 'Original file' },
  { Icon: Zap, label: 'No app needed' },
  { Icon: ShieldCheck, label: 'No watermark' }
]

const StatusRegion = ({ children }) => (
  <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
    {children}
  </Box>
)

export const Hero = () => {
  useReferrerPolicy('no-referrer')
  const [downloadStatus, setDownloadStatus] = useState({
    result: null,
    text: ''
  })
  const {
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    lastSubmittedRef,
    findVideo,
    handleBlur
  } = useVideoDownloaderState()

  const submitUrl = value => {
    trackEvent('video downloader fetch')
    const normalizedUrl = value.trim() ? prependHttp(value.trim()) : ''
    if (
      normalizedUrl &&
      lastSubmittedRef.current === normalizedUrl &&
      result &&
      !error
    ) {
      return
    }
    findVideo(value)
  }

  const handleSubmit = event => {
    if (event) event.preventDefault()
    skipBlurRef.current = true
    submitUrl(inputUrl)
  }

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      skipBlurRef.current = true
      setInputUrl(currentUrl)
      event.target.blur()
    }
  }

  const handleExample = url => {
    trackEvent('video downloader fetch')
    skipBlurRef.current = true
    findVideo(url)
  }

  const trimmedInput = inputUrl.trim()
  const showResult = Boolean(result) && !isLoading

  const announceDownload = useCallback(
    text => setDownloadStatus({ result, text }),
    [result]
  )

  const status = !showResult
    ? ''
    : downloadStatus.result === result
      ? downloadStatus.text
      : resultStatus(result)

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>Video Downloader</Heading>
      <Caption forwardedAs='h2' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste a link to a post or page. Get the video file, usually MP4, ready
        to save.
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

      <Flex
        css={theme({
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          minWidth: 0
        })}
      >
        <Flex
          as='form'
          css={theme({
            mt: [2, 2, 3, 3],
            pt: [3, 3, 4, 4],
            pb: 2,
            mx: [0, 0, 'auto', 'auto'],
            width: ['100%', 'auto'],
            maxWidth: '100%',
            justifyContent: 'center',
            flexDirection: ['column', 'column', 'row', 'row']
          })}
          onSubmit={handleSubmit}
        >
          <Box css={theme({ width: ['100%', 'auto'] })}>
            <Input
              id='video-url'
              autoFocus
              labelCss={{
                width: [
                  '100%',
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH
                ]
              }}
              css={theme({ fontSize: 2, width: '100%' })}
              iconComponent={
                <InputIcon.Microlink
                  url={trimmedInput ? prependHttp(trimmedInput) : undefined}
                />
              }
              aria-invalid={Boolean(inputError)}
              aria-describedby={inputError ? 'video-url-error' : undefined}
              label='Video link'
              autoCapitalize='none'
              autoComplete='url'
              autoCorrect='off'
              inputMode='url'
              name='url'
              example='x.com/user/status/123'
              spellCheck={false}
              type='text'
              value={inputUrl}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              onChange={event => {
                if (inputError) setInputError('')
                setInputUrl(event.target.value)
              }}
            />
          </Box>
          <Button
            type='submit'
            css={theme({
              mt: [3, 3, 0, 0],
              ml: [0, 2, 2, 2],
              width: ['100%', 'auto']
            })}
            loading={isLoading}
          >
            Find video
          </Button>
        </Flex>
      </Flex>

      {inputError && (
        <Text
          as='p'
          id='video-url-error'
          role='alert'
          css={theme({
            mt: 1,
            color: 'red8',
            fontSize: 1,
            textAlign: 'center'
          })}
        >
          {inputError}
        </Text>
      )}

      <ToolExamples
        examples={EXAMPLES}
        path={TOOL_PATH}
        onPick={handleExample}
      />

      {error && (
        <ToolError
          framed
          error={error}
          onRetry={() => submitUrl(currentUrl)}
          fallback={error.message || "We couldn't read this page."}
          source='video-downloader'
        />
      )}

      <StatusRegion>{status}</StatusRegion>

      {showResult && (
        <VideoResult
          result={result}
          pageUrl={prependHttp(currentUrl.trim())}
          onStatus={announceDownload}
        />
      )}
    </Box>
  )
}
