import React from 'react'
import { Images, Layers, ShieldCheck } from 'lucide-react'
import prependHttp from 'prepend-http'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { CARD_MARGIN_ON_TABLET } from 'components/patterns/Tools/side-margin'
import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { ImagesResult } from '../result'
import { EXAMPLES, TOOL_PATH, countImages } from '../shared'
import { useImageExtractorState } from './use-image-extractor-state'

const LOADING_WIDTH = 860
const LOADING_HEIGHT = 320

const OPEN_FAILED =
  'We couldn’t open this page. Check the link, and that anyone can see the page without signing in.'

const HIGHLIGHTS = [
  { Icon: Images, label: 'Original files' },
  { Icon: Layers, label: 'One image or all in a ZIP' },
  { Icon: ShieldCheck, label: 'No login, no extension' }
]

const announcementOf = images =>
  images.length === 0
    ? 'No images found on this page.'
    : `${countImages(images.length)} found.`

export const Hero = () => {
  useReferrerPolicy('no-referrer')
  const {
    inputUrl,
    inputError,
    currentUrl,
    images,
    error,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleExample,
    retry
  } = useImageExtractorState()

  const trimmedInput = inputUrl.trim()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>Image Extractor</Heading>
      <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste a link and see every image on the page. Download one, or all of
        them in a ZIP.
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

      <UrlForm
        id='image-extractor-url'
        label='Page link'
        example='example.com/gallery'
        icon={
          <InputIcon.Microlink
            url={trimmedInput ? prependHttp(trimmedInput) : undefined}
          />
        }
        buttonLabel='Get images'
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

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {images && announcementOf(images)}
      </Box>

      {isLoading && (
        <ToolSurface css={theme({ mt: 4, mx: CARD_MARGIN_ON_TABLET })}>
          <ToolLoadingState
            label='Finding images'
            maxWidth={LOADING_WIDTH}
            maxHeight={LOADING_HEIGHT}
          />
        </ToolSurface>
      )}

      {error && (
        <ToolError
          framed
          error={error}
          fallback={OPEN_FAILED}
          onRetry={retry}
          source='image-extractor'
        />
      )}

      {images && (
        <ImagesResult
          key={currentUrl}
          images={images}
          pageUrl={prependHttp(currentUrl)}
        />
      )}
    </Box>
  )
}
