import { trackEvent } from 'helpers/gtag'
import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'

import NerdStatsOverlay, {
  NerdStatsToggle
} from 'components/patterns/NerdStats/NerdStats'

import { ResultActions } from 'components/patterns/Tools/ResultActions'
import {
  FadeIn,
  ViewportCard
} from 'components/patterns/Tools/preview-display-states'

export const ResultPreview = ({
  scrollAreaRef,
  containerHeight,
  maxWidth,
  videoUrl,
  previewImageUrl,
  toClipboard,
  nerdStats,
  mqlQuery,
  responseData,
  showNerdStats,
  onToggleNerdStats
}) => (
  <FadeIn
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
      <ViewportCard style={{ maxWidth: `${maxWidth}px` }}>
        <video
          src={videoUrl}
          poster={previewImageUrl}
          autoPlay
          loop
          muted
          playsInline
          style={{
            width: '100%',
            maxWidth: '100%',
            display: 'block',
            objectFit: 'contain'
          }}
        >
          <track kind='descriptions' label='Animated screenshot' />
        </video>
      </ViewportCard>
    </Box>

    <ResultActions
      fileUrl={videoUrl}
      getFileName={() => `animated-screenshot-${Date.now()}.mp4`}
      openLabel='Open animated screenshot in new tab'
      toClipboard={toClipboard}
      onDownload={() =>
        trackEvent('screenshot download', { variant: 'animated' })}
      onCopy={() => trackEvent('screenshot copy url', { variant: 'animated' })}
      savingIcon={null}
      confirmsCopy={false}
    >
      {nerdStats && (
        <NerdStatsToggle active={showNerdStats} onClick={onToggleNerdStats} />
      )}
    </ResultActions>
  </FadeIn>
)
