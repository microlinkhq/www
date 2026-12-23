import React, { useCallback, useState } from 'react'
import { theme } from 'theme'
import { Film, ShieldCheck, Zap } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { VideoResult, resultStatus } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { useVideoDownloaderState } from './use-video-downloader-state'
import { BrandName } from 'components/patterns/BrandName'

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
        Paste a link from <BrandName brand='X'>X/Twitter</BrandName>,{' '}
        <BrandName brand='Facebook' />, <BrandName brand='Instagram' />,{' '}
        <BrandName brand='TikTok' />, <BrandName brand='YouTube' /> or any page
        with a video. Download the original file.
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

      <UrlForm
        id='video-url'
        label='Video link'
        example='x.com/user/status/123'
        icon={
          <InputIcon.Microlink
            url={trimmedInput ? prependHttp(trimmedInput) : undefined}
          />
        }
        buttonLabel='Find video'
        isLoading={isLoading}
        error={inputError}
        onSubmit={handleSubmit}
        value={inputUrl}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
      />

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
