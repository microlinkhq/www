import React from 'react'
import { theme, layout } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { videoFacts, videoFilename } from 'helpers/video-downloader'
import { DownloadActions } from './download-actions'

const FALLBACK_ASPECT_RATIO = '16 / 9'

const aspectRatioOf = ({ width, height }) =>
  width > 0 && height > 0 ? `${width} / ${height}` : FALLBACK_ASPECT_RATIO

const Player = ({ video, poster }) => (
  <Box
    as='video'
    controls
    playsInline
    preload='metadata'
    src={video.url}
    poster={poster || undefined}
    aria-label='Video preview'
    css={theme({
      display: 'block',
      width: '100%',
      maxHeight: '480px',
      bg: 'black',
      aspectRatio: aspectRatioOf(video),
      objectFit: 'contain'
    })}
  />
)

const Facts = ({ publisher, video }) => (
  <Text
    css={theme({
      pt: 1,
      fontSize: 1,
      color: 'black60',
      fontVariantNumeric: 'tabular-nums'
    })}
  >
    {[publisher, ...videoFacts(video)].filter(Boolean).join(' · ')}
  </Text>
)

const Frame = ({ children }) => (
  <Box
    css={theme({
      mt: 4,
      width: '100%',
      maxWidth: layout.small,
      minWidth: 0,
      mx: 'auto'
    })}
  >
    {children}
  </Box>
)

const VideoFound = ({ result, onStatus }) => {
  const { video, title, publisher, image } = result

  return (
    <ToolSurface>
      <Player video={video} poster={image} />
      <Box css={theme({ p: [3, 4] })}>
        <Text
          as='p'
          css={theme({
            fontWeight: 'bold',
            overflowWrap: 'anywhere',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          })}
        >
          {title || 'Untitled video'}
        </Text>
        <Facts publisher={publisher} video={video} />
        <DownloadActions
          video={video}
          filename={videoFilename({ title, type: video.type })}
          onStatus={onStatus}
        />
      </Box>
    </ToolSurface>
  )
}

const NoVideo = ({ result, pageUrl }) => (
  <ToolSurface css={theme({ px: [3, 4], py: [4, 5], textAlign: 'center' })}>
    <Text css={theme({ fontWeight: 'bold' })}>
      No downloadable video on this page
    </Text>
    <Text
      as='p'
      css={theme({ pt: 2, fontSize: 1, color: 'black60', mx: 'auto' })}
    >
      {result.title ? <b>{result.title}</b> : 'The page'} loaded, but it has no
      video file we can hand you. Check that the link points to a single post
      with a video, not a profile or feed, and that the post is public.
    </Text>
    <Flex
      css={theme({
        pt: 3,
        gap: 3,
        justifyContent: 'center',
        flexWrap: 'wrap'
      })}
    >
      <ArrowLink href={`/tools/embed-url?url=${encodeURIComponent(pageUrl)}`}>
        Embed it instead
      </ArrowLink>
      <Link href='mailto:hello@microlink.io'>Report this link</Link>
    </Flex>
  </ToolSurface>
)

export const resultStatus = result =>
  result.video
    ? `Video found: ${result.title || 'untitled video'}.`
    : 'No downloadable video on this page.'

export const VideoResult = ({ result, pageUrl, onStatus }) => (
  <Frame>
    {result.video
      ? (
        <VideoFound result={result} onStatus={onStatus} />
        )
      : (
        <NoVideo result={result} pageUrl={pageUrl} />
        )}
  </Frame>
)
