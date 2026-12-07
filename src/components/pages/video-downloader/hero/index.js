import React, { useCallback, useState } from 'react'
import { theme } from 'theme'
import { Film, ShieldCheck, Zap } from 'lucide-react'
import prependHttp from 'prepend-http'
import { siFacebook, siInstagram, siTiktok, siX, siYoutube } from 'simple-icons'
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
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { VideoResult, resultStatus } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { useVideoDownloaderState } from './use-video-downloader-state'
import { Platform } from './platform'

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
  const [announced, setAnnounced] = useState({})
  const {
    inputUrl,
    inputError,
    currentUrl,
    result,
    error,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleExample,
    retry
  } = useVideoDownloaderState()

  const announceDownload = useCallback(
    text => setAnnounced({ result, text }),
    [result]
  )

  const trimmedInput = inputUrl.trim()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>Video Downloader</Heading>
      <Caption forwardedAs='h2' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste a link from <Platform icon={siX}>X/Twitter</Platform>,{' '}
        <Platform icon={siFacebook}>Facebook</Platform>,{' '}
        <Platform icon={siInstagram}>Instagram</Platform>,{' '}
        <Platform icon={siTiktok}>TikTok</Platform>,{' '}
        <Platform icon={siYoutube}>YouTube</Platform> or any page with a video.
        Download the original file.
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
              onChange={handleChange}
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
          onRetry={retry}
          source='video-downloader'
        />
      )}

      <StatusRegion>{result && resultStatus(result, announced)}</StatusRegion>

      {result && (
        <VideoResult
          result={result}
          pageUrl={prependHttp(currentUrl)}
          onStatus={announceDownload}
        />
      )}
    </Box>
  )
}
