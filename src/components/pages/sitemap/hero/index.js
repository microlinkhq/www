import React from 'react'
import { theme } from 'theme'
import { FileText, Shield, Zap } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { Results } from 'components/pages/sitemap/results'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { useSitemapState } from './use-sitemap-state'

const HIGHLIGHTS = [
  { Icon: Zap, label: 'Respects robots.txt' },
  { Icon: FileText, label: 'Finds all sitemap files' },
  { Icon: Shield, label: 'Fast and free' }
]

const EXAMPLES = [
  { label: 'microlink.io', url: 'https://microlink.io' },
  { label: 'vercel.com', url: 'https://vercel.com' },
  { label: 'stripe.com', url: 'https://stripe.com' }
]

export const Hero = () => {
  const {
    inputUrl,
    inputError,
    urls,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleSubmit,
    handleExample,
    retry
  } = useSitemapState()

  const trimmedInput = inputUrl.trim()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Box id='input' css={theme({ width: '100%', minWidth: 0 })}>
        <Heading>Sitemap URLs</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [3, 3, 4, 4],
            px: [4, 0]
          })}
        >
          Paste a site URL. We’ll find its sitemap and list every URL without
          duplicates.
        </Caption>

        <ToolHighlights items={HIGHLIGHTS} />

        <UrlForm
          id='sitemap-url'
          label='Site URL'
          example='unavatar.io'
          icon={
            <InputIcon.Microlink
              url={trimmedInput ? prependHttp(trimmedInput) : undefined}
            />
          }
          buttonLabel='List URLs'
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
          path='/tools/sitemap'
          onPick={handleExample}
        />
      </Box>

      {error && (
        <ToolError
          framed
          error={error}
          onRetry={retry}
          fallback={error.message || "We couldn't read this site's sitemap."}
          source='sitemap'
        />
      )}

      {urls && <Results urls={urls} />}
    </Box>
  )
}
