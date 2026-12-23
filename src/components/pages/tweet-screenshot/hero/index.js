import React, { useCallback, useState } from 'react'
import { theme } from 'theme'
import { BadgeCheck, Download, SunMoon } from 'lucide-react'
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
import { CapturePlaceholder, ScreenshotResult, resultStatus } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { ThemeField } from './theme-field'
import { useTweetScreenshotState } from './use-tweet-screenshot-state'

const HIGHLIGHTS = [
  { Icon: BadgeCheck, label: 'The real post' },
  { Icon: SunMoon, label: 'Light or dark' },
  { Icon: Download, label: 'PNG download' }
]

const StatusRegion = ({ children }) => (
  <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
    {children}
  </Box>
)

export const Hero = () => {
  const [announced, setAnnounced] = useState({})
  const {
    inputUrl,
    inputError,
    currentUrl,
    theme: postTheme,
    result,
    error,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleTheme,
    handleExample,
    retry
  } = useTweetScreenshotState()

  const announceDownload = useCallback(
    text => setAnnounced({ result, text }),
    [result]
  )

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>Tweet Screenshot</Heading>
      <Caption forwardedAs='h2' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste the link to a post on X. Get a clean PNG of the real post, in
        light or dark mode.
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

      <UrlForm
        id='post-url'
        label='Post link'
        example='x.com/user/status/123'
        icon={<InputIcon />}
        buttonLabel='Capture'
        isLoading={isLoading}
        error={inputError}
        onSubmit={handleSubmit}
        value={inputUrl}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
      />

      <ThemeField value={postTheme} onChange={handleTheme} />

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
          source='tweet-screenshot'
        />
      )}

      <StatusRegion>
        {isLoading && 'Capturing the post…'}
        {result && resultStatus(result, announced)}
      </StatusRegion>

      {isLoading && <CapturePlaceholder />}

      {result && (
        <ScreenshotResult
          key={`${result.id}:${result.theme}`}
          result={result}
          postUrl={prependHttp(currentUrl)}
          onStatus={announceDownload}
        />
      )}
    </Box>
  )
}
