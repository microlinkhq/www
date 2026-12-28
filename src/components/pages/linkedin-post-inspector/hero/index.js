import React from 'react'
import { theme } from 'theme'
import { Image, LockOpen, Tags } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { ToolVariants } from 'components/patterns/Tools/ToolVariants'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { InspectPlaceholder, InspectResult } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { useLinkedInInspectorState } from './use-linkedin-inspector-state'

const HIGHLIGHTS = [
  { Icon: Image, label: 'The LinkedIn card' },
  { Icon: Tags, label: 'og tag checks' },
  { Icon: LockOpen, label: 'No LinkedIn login' }
]

export const Hero = () => {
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
  } = useLinkedInInspectorState()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>LinkedIn Post Inspector</Heading>
      <Caption forwardedAs='h2' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste a URL. See the card LinkedIn will draw for it and which og tags
        are missing. No LinkedIn account needed.
      </Caption>

      <ToolVariants />

      <ToolHighlights items={HIGHLIGHTS} />

      <UrlForm
        id='inspect-url'
        label='URL'
        example='example.com/blog/post'
        icon={<InputIcon />}
        buttonLabel='Inspect'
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
          source='linkedin-post-inspector'
        />
      )}

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {isLoading && 'Reading the tags…'}
        {result && 'Inspection ready.'}
      </Box>

      {isLoading && <InspectPlaceholder />}

      {result && (
        <InspectResult data={result} inspectedUrl={prependHttp(currentUrl)} />
      )}
    </Box>
  )
}
