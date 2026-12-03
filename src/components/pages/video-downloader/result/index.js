import React from 'react'
import { theme, layout } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { videoFilename } from 'helpers/video-downloader'
import { DownloadActions } from './download-actions'

export const FALLBACK_ASPECT_RATIO = '16 / 9'

export const aspectRatioOf = ({ width, height }) =>
  width > 0 && height > 0 ? `${width} / ${height}` : FALLBACK_ASPECT_RATIO

const Player = ({ video, poster, title }) => (
  <Box
    as='video'
    controls
    playsInline
    preload='metadata'
    src={video.url}
    poster={poster}
    aria-label={title || 'Video preview'}
    css={theme({
      display: 'block',
      width: '100%',
      maxHeight: '480px',
      bg: 'black',
      borderRadius: 4,
      aspectRatio: aspectRatioOf(video),
      objectFit: 'contain'
    })}
  />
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
  const { video, title, image } = result

  return (
    <>
      <Player video={video} poster={image} title={title} />
      <Box css={theme({ pt: [3, 4] })}>
        <DownloadActions
          video={video}
          filename={videoFilename({ title, type: video.type })}
          onStatus={onStatus}
        />
      </Box>
    </>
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

export const resultStatus = (result, announced = {}) => {
  if (announced.result === result) return announced.text
  return result.video
    ? `Video found: ${result.title || 'untitled video'}.`
    : 'No downloadable video on this page.'
}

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
