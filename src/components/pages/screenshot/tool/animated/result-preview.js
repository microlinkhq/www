import { trackEvent } from 'helpers/gtag'
import { theme } from 'theme'
import React from 'react'
import { Clipboard, Download, ExternalLink } from 'lucide-react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'

import NerdStatsOverlay, {
  NerdStatsToggle
} from 'components/patterns/NerdStats/NerdStats'
import Tooltip from 'components/patterns/Tooltip/Tooltip'

import {
  ActionButton,
  downloadFile,
  FadeIn,
  ViewportCard
} from 'components/pages/screenshot/preview-display-states'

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

    <Flex
      css={theme({
        p: 3,
        gap: 2,
        borderTop: 1,
        borderColor: 'black05',
        bg: 'white',
        flexWrap: 'wrap'
      })}
    >
      <ActionButton
        role='button'
        tabIndex={0}
        onClick={e => {
          e.preventDefault()
          trackEvent('screenshot download', { variant: 'animated' })
          downloadFile(videoUrl, `animated-screenshot-${Date.now()}.mp4`)
        }}
        css={theme({
          bg: 'black',
          color: 'white',
          _hover: { bg: 'black80' }
        })}
      >
        <Download size={15} />
        <Caps css={theme({ fontSize: 0 })}>Download</Caps>
      </ActionButton>

      <ActionButton
        as='button'
        type='button'
        onClick={() => {
          trackEvent('screenshot copy url', { variant: 'animated' })
          toClipboard({
            copy: videoUrl,
            text: Tooltip.TEXT.COPIED('URL')
          })
        }}
        css={theme({
          bg: 'white',
          color: 'black80',
          border: 1,
          borderColor: 'black10',
          width: '100%',
          _hover: { bg: 'gray1', borderColor: 'black20' }
        })}
      >
        <Clipboard size={15} />
        <Caps css={theme({ fontSize: 0 })}>Copy URL</Caps>
      </ActionButton>

      <ActionButton
        href={videoUrl}
        target='_blank'
        rel='noopener noreferrer'
        aria-label='Open animated screenshot in new tab'
        css={theme({
          bg: 'white',
          color: 'black80',
          border: 1,
          borderColor: 'black10',
          _hover: { bg: 'gray1', borderColor: 'black20' }
        })}
      >
        <ExternalLink size={15} />
        <Caps css={theme({ fontSize: 0 })}>Open</Caps>
      </ActionButton>
      {nerdStats && (
        <NerdStatsToggle active={showNerdStats} onClick={onToggleNerdStats} />
      )}
    </Flex>
  </FadeIn>
)
