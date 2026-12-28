import React from 'react'
import { trackEvent } from 'helpers/gtag'
import { theme } from 'theme'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import InputIcon from 'components/elements/Input/InputIcon'
import { Metatags } from 'components/pages/sharing-debugger/metatags'
import FetchProvider from 'components/patterns/FetchProvider'
import Caption from 'components/patterns/Caption/Caption'
import { isDevelopment } from 'helpers/is-development'
import { hasDomainLikeHostname } from 'helpers/url-input'
import {
  buildSharingDebuggerUrl,
  buildSharingDebuggerDisplayUrl
} from 'helpers/share-debugger-url'
import { Link } from 'components/elements/Link'
import { ToolVariants } from 'components/patterns/Tools/ToolVariants'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { PlatformTabs } from './platform-tabs'
import { PreviewGrid } from './preview-grid'
import { resultIconOf } from './result-icon'
import {
  DEFAULT_URL,
  useSharingDebuggerState
} from './use-sharing-debugger-state'
import { useForcedError } from 'components/hook/use-forced-error'
import { normalizeApiError } from 'helpers/api-error'

const HAS_FORCE = !isDevelopment

export const Hero = () => {
  const {
    query,
    hasQuery,
    inputError,
    setInputError,
    currentAnalyzedUrl,
    setCurrentAnalyzedUrl,
    selectedPlatform,
    setSelectedPlatform,
    inputUrl,
    setInputUrl,
    showValidation,
    setShowValidation,
    isDefaultDemo,
    setIsDefaultDemo,
    doFetchRef,
    prevFetchStatusRef
  } = useSharingDebuggerState()
  const forcedError = useForcedError(null)

  return (
    <FetchProvider mqlOpts={{ force: HAS_FORCE, meta: true }}>
      {({ status, doFetch, data, error }) => {
        const isLoading =
          (hasQuery && status === 'initial') || status === 'fetching'
        const metadata = data || null
        const shownError = forcedError || (status === 'error' ? error : null)
        const shouldShowInlineError = Boolean(shownError)
        const shareResultUrl = buildSharingDebuggerUrl(currentAnalyzedUrl)
        const shareResultDisplayUrl =
          buildSharingDebuggerDisplayUrl(currentAnalyzedUrl)
        const submitUrl = value => {
          trackEvent('debugger preview')
          const trimmedValue = value.trim()

          if (!trimmedValue) {
            setInputError('Enter a URL to inspect.')
            return
          }

          const normalizedUrl = prependHttp(trimmedValue)

          if (!hasDomainLikeHostname(normalizedUrl)) {
            setInputError('Enter a valid URL format.')
            return
          }

          if (
            status !== 'error' &&
            currentAnalyzedUrl &&
            normalizedUrl === prependHttp(currentAnalyzedUrl)
          ) {
            return
          }

          setInputError('')
          setShowValidation(true)
          setInputUrl(trimmedValue)
          setCurrentAnalyzedUrl(trimmedValue)
          doFetch(normalizedUrl, { queryUrl: trimmedValue })
        }

        const handleSubmit = event => {
          if (event) event.preventDefault()
          submitUrl(inputUrl)
        }

        doFetchRef.current = doFetch

        const prevStatus = prevFetchStatusRef.current
        prevFetchStatusRef.current = status

        if (
          isDefaultDemo &&
          prevStatus === 'fetching' &&
          (status === 'fetched' || status === 'error') &&
          prependHttp(currentAnalyzedUrl) !== DEFAULT_URL
        ) {
          setIsDefaultDemo(false)
        }

        const resultIcon = resultIconOf({
          inputUrl,
          analyzedUrl: currentAnalyzedUrl,
          logoUrl: metadata?.logo?.url
        })

        return (
          <Box as='section' id='hero'>
            <Box id='input'>
              <Heading>Sharing debugger</Heading>
              <Caption
                forwardedAs='h2'
                css={theme({
                  pt: '20px',
                  px: [4, 0]
                })}
              >
                Paste a URL. Preview how it appears on X, Facebook, LinkedIn,
                and every major network. Validate its Open Graph, Twitter Cards,
                JSON-LD, microdata, and RDFa.
              </Caption>

              <ToolVariants />

              <UrlForm
                id='sharing-debugger-url'
                label='URL'
                example='github.com/microlinkhq/browserless'
                icon={<InputIcon.Microlink {...resultIcon} />}
                buttonLabel='Preview'
                isLoading={isLoading}
                error={inputError}
                onSubmit={handleSubmit}
                stretch={false}
                value={inputUrl}
                onChange={event => {
                  if (inputError) setInputError('')
                  setInputUrl(event.target.value)
                }}
              />
            </Box>

            {shouldShowInlineError && (
              <ToolError
                framed
                error={shownError}
                onRetry={() =>
                  submitUrl(inputUrl || currentAnalyzedUrl || query.url || '')}
                fallback={
                  normalizeApiError.fromMql(
                    shownError,
                    "We couldn't fetch metadata for this URL."
                  ).message
                }
                source='sharing-debugger'
              >
                {shownError.more && (
                  <Link href={shownError.more} logoIcon>
                    Report it
                  </Link>
                )}
              </ToolError>
            )}

            {isDefaultDemo && metadata && (
              <Text
                as='p'
                aria-live='polite'
                css={theme({
                  mt: 4,
                  pb: 0,
                  fontSize: 1,
                  color: 'black80',
                  textAlign: 'center'
                })}
              >
                Showing example results for{' '}
                <Text
                  as='span'
                  css={theme({ fontWeight: 'bold', color: 'black80' })}
                >
                  microlink.io
                </Text>
                . Enter any URL above to debug your own.
              </Text>
            )}

            {metadata && (
              <Box id='previews'>
                <Flex
                  css={theme({
                    mt: 4,
                    flexDirection: 'column',
                    mx: 'auto'
                  })}
                >
                  <PlatformTabs
                    selectedPlatform={selectedPlatform}
                    setSelectedPlatform={setSelectedPlatform}
                  />

                  <Flex
                    css={theme({
                      flexDirection: 'column',
                      pt: 3
                    })}
                  >
                    <PreviewGrid
                      selectedPlatform={selectedPlatform}
                      metadata={metadata}
                    />
                    {showValidation && (
                      <Flex
                        as='section'
                        id='metatags'
                        css={theme({ justifyContent: 'center' })}
                      >
                        <Metatags
                          metadata={metadata}
                          shareResultUrl={shareResultUrl}
                          shareResultDisplayUrl={shareResultDisplayUrl}
                        />
                      </Flex>
                    )}
                  </Flex>
                </Flex>
              </Box>
            )}
          </Box>
        )
      }}
    </FetchProvider>
  )
}
