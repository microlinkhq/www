import { trackEvent } from 'helpers/gtag'
import { colors, theme } from 'theme'
import React from 'react'
import { ExternalLink } from 'lucide-react'

import Box from 'components/elements/Box'
import DotSpinner from 'components/elements/DotSpinner'
import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'
import Text from 'components/elements/Text'

import { ToolError } from 'components/patterns/ApiError/ToolError'
import { PreviewEmptyState } from 'components/patterns/Tools/PreviewEmptyState'
import {
  FadeIn,
  SkeletonPulse,
  ViewportCard
} from 'components/patterns/Tools/preview-primitives'
import { ResultActions } from 'components/patterns/Tools/ResultActions'

import NerdStatsOverlay, {
  NerdStatsToggle
} from 'components/patterns/NerdStats/NerdStats'

export const PreviewLoadingState = ({
  imageUrl,
  isLoading,
  loadingText,
  maxWidth,
  maxHeight,
  setImagePainted
}) => (
  <FadeIn
    key='loading'
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    })}
  >
    <Box
      css={theme({
        p: [3],
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      })}
    >
      {imageUrl && !isLoading && (
        <img
          src={imageUrl}
          alt=''
          aria-hidden
          onLoad={() => setImagePainted(true)}
          style={{
            position: 'absolute',
            opacity: 0,
            pointerEvents: 'none',
            width: 0,
            height: 0
          }}
        />
      )}
      <ViewportCard
        style={{
          maxWidth: `${maxWidth}px`,
          maxHeight: `${maxHeight}px`
        }}
      >
        <SkeletonPulse
          role='progressbar'
          aria-label={isLoading ? loadingText : 'Loading image'}
          style={{
            width: '100%',
            height: `${maxHeight}px`
          }}
        />
      </ViewportCard>
    </Box>
    <Flex
      css={theme({
        p: 3,
        gap: 2,
        borderTop: 1,
        borderColor: 'black05',
        bg: 'white',
        justifyContent: 'center',
        alignItems: 'center'
      })}
      aria-live='polite'
      aria-label={isLoading ? loadingText : 'Loading image'}
    >
      <Spinner width='20px' height='14px' />
      <Text
        css={theme({
          color: 'black50',
          fontSize: 1,
          fontFamily: 'sans'
        })}
      >
        {isLoading ? loadingText : 'Loading image'}
        <DotSpinner />
      </Text>
    </Flex>
  </FadeIn>
)

const CenteredState = props => (
  <FadeIn
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: ['380px', '380px', '520px'],
      px: 4,
      textAlign: 'center'
    })}
    {...props}
  />
)

export const PreviewEmptyScreen = props => (
  <CenteredState key='empty'>
    <PreviewEmptyState {...props} />
  </CenteredState>
)

export const PreviewErrorState = ({ error, onRetry, signupSource }) => (
  <CenteredState key='error'>
    <ToolError error={error} onRetry={onRetry} source={signupSource} />
  </CenteredState>
)

export const PreviewResultState = ({
  scrollAreaRef,
  showNerdStats,
  nerdStats,
  mqlQuery,
  responseData,
  isPreviewTooBig,
  setIsPreviewTooBig,
  maxWidth,
  containerHeight,
  url,
  imageUrl,
  trackingVariant,
  toClipboard,
  onToggleNerdStats
}) => (
  <FadeIn
    key='result'
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    })}
  >
    <Box
      ref={scrollAreaRef}
      css={theme({
        p: [3],
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden',
        minHeight: `${containerHeight}px`,
        maxHeight: ['60vh', '750px', '750px'],
        WebkitOverflowScrolling: 'touch',
        position: 'relative'
      })}
    >
      {showNerdStats && nerdStats && (
        <NerdStatsOverlay
          stats={nerdStats}
          mqlQuery={mqlQuery}
          responseData={responseData}
        />
      )}
      {isPreviewTooBig && (
        <Flex
          css={theme({
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100%'
          })}
        >
          <ViewportCard
            as='section'
            aria-live='polite'
            aria-label='Screenshot preview notice'
            style={{ maxWidth: `${maxWidth}px` }}
          >
            <Flex
              css={theme({
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                p: [4, 5],
                textAlign: 'center',
                bg: 'gray0'
              })}
            >
              <Box
                css={theme({
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 3
                })}
                style={{
                  background: colors.black025
                }}
              >
                <ExternalLink size={26} color={colors.link} />
              </Box>
              <Text
                role='status'
                css={theme({
                  fontSize: 2,
                  fontWeight: 'bold',
                  color: 'black80',
                  fontFamily: 'sans'
                })}
              >
                This screenshot is too large to preview here.
              </Text>
              <Text
                css={theme({
                  pt: 2,
                  fontSize: 1,
                  color: 'black60',
                  maxWidth: '420px',
                  fontFamily: 'sans'
                })}
              >
                You can still download the full image or open it in a new
                browser tab using the options below.
              </Text>
            </Flex>
          </ViewportCard>
        </Flex>
      )}
      {!isPreviewTooBig && (
        <ViewportCard style={{ maxWidth: `${maxWidth}px` }}>
          <img
            alt={`Screenshot of ${url}`}
            src={imageUrl}
            loading='lazy'
            decoding='async'
            onError={() => setIsPreviewTooBig(true)}
            style={{
              width: '100%',
              maxWidth: '100%',
              display: 'block',
              objectFit: 'contain',
              imageRendering: '-webkit-optimize-contrast'
            }}
          />
        </ViewportCard>
      )}
    </Box>

    <ResultActions
      fileUrl={imageUrl}
      getFileName={() => `screenshot-${Date.now()}.png`}
      openLabel='Open screenshot in new tab'
      toClipboard={toClipboard}
      onDownload={() =>
        trackEvent('screenshot download', { variant: trackingVariant })}
      onCopy={() =>
        trackEvent('screenshot copy url', { variant: trackingVariant })}
    >
      {nerdStats && (
        <NerdStatsToggle active={showNerdStats} onClick={onToggleNerdStats} />
      )}
    </ResultActions>
  </FadeIn>
)
