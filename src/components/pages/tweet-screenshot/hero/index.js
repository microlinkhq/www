import React, { useCallback, useState } from 'react'
import { theme } from 'theme'
import { BadgeCheck, Download, SunMoon } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { BrandLogos } from 'components/patterns/BrandName/tree'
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
        <BrandLogos>
          Paste the link to a post on X. Get a clean PNG of the real post, in
          light or dark mode.
        </BrandLogos>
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
              id='post-url'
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
              iconComponent={<InputIcon />}
              aria-invalid={Boolean(inputError)}
              aria-describedby={inputError ? 'post-url-error' : undefined}
              label='Post link'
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
            Capture
          </Button>
        </Flex>
      </Flex>

      {inputError && (
        <Text
          as='p'
          id='post-url-error'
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
