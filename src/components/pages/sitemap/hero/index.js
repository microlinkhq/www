import React from 'react'
import { theme } from 'theme'
import { FileText, Funnel, Shield } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import Caption from 'components/patterns/Caption/Caption'
import { Results, announcementOf } from 'components/pages/sitemap/results'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { Filters } from './filters'
import { useMorePages } from './use-more-pages'
import { useSitemapState } from './use-sitemap-state'

const HIGHLIGHTS = [
  { Icon: FileText, label: 'No sitemap file needed' },
  { Icon: Funnel, label: 'Filters by path' },
  { Icon: Shield, label: 'Free, no account' }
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
    filters,
    result,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleFilter,
    handleSubmit,
    handleExample,
    retry
  } = useSitemapState()
  const {
    sitemap,
    needsRepeat,
    isLoadingMore,
    moreError,
    loadMore,
    retryLoad
  } = useMorePages(result)

  const trimmedInput = inputUrl.trim()
  const site = result && new URL(result.site).host

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Box id='input' css={theme({ width: '100%', minWidth: 0 })}>
        <Heading>Sitemap Extractor</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [3, 3, 4, 4],
            px: [4, 0]
          })}
        >
          Find and list all the pages of a website, with the date each one last
          changed.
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
          buttonLabel='List pages'
          isLoading={isLoading}
          error={inputError}
          onSubmit={handleSubmit}
          value={inputUrl}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />

        <Filters
          filters={filters}
          onChange={handleFilter}
          onSubmit={handleSubmit}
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
          fallback={error.message || "We couldn't list the pages of this site."}
          source='sitemap'
        />
      )}

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {sitemap &&
          (isLoadingMore
            ? 'Loading…'
            : announcementOf(sitemap, { site, filters: result.filters }))}
      </Box>

      {sitemap && (
        <Results
          site={site}
          sitemap={sitemap}
          filters={result.filters}
          needsRepeat={needsRepeat}
          isLoadingMore={isLoadingMore}
          moreError={moreError}
          onLoadMore={loadMore}
          onRetryLoad={retryLoad}
        />
      )}
    </Box>
  )
}
