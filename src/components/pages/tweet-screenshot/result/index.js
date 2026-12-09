import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import {
  VIEWPORT,
  screenshotAlt,
  screenshotFilename
} from 'helpers/tweet-screenshot'
import {
  DOWNLOAD_FAILED,
  useScreenshotDownload
} from './use-screenshot-download'

const CARD_MAX_WIDTH = `${VIEWPORT.width}px`
const PLACEHOLDER_HEIGHT = '320px'

export const displaySize = ({ width, height }) =>
  width > 0 && height > 0
    ? {
        width: width / VIEWPORT.deviceScaleFactor,
        height: height / VIEWPORT.deviceScaleFactor
      }
    : {}

const Frame = ({ children }) => (
  <Box
    css={theme({
      mt: 4,
      width: '100%',
      maxWidth: CARD_MAX_WIDTH,
      minWidth: 0,
      mx: 'auto'
    })}
  >
    {children}
  </Box>
)

export const CapturePlaceholder = () => (
  <Frame>
    <ToolSurface
      aria-hidden
      css={theme({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: PLACEHOLDER_HEIGHT,
        px: 3
      })}
    >
      <Text css={theme({ fontSize: 1, color: 'black60' })}>
        Capturing the post…
      </Text>
    </ToolSurface>
  </Frame>
)

const Captured = ({ result, onStatus }) => {
  const filename = screenshotFilename(result)
  const { isDownloading, failed, download } = useScreenshotDownload({
    url: result.image,
    filename,
    onStatus
  })

  return (
    <>
      <Box
        as='img'
        src={result.image}
        alt={screenshotAlt(result)}
        {...displaySize(result)}
        css={theme({
          display: 'block',
          width: '100%',
          height: 'auto',
          mx: 'auto',
          borderRadius: 4,
          boxShadow: 2
        })}
      />
      <Flex
        css={theme({
          pt: [3, 4],
          gap: 3,
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap'
        })}
      >
        <Button
          type='button'
          variant='featured'
          loading={isDownloading}
          disabled={isDownloading}
          onClick={download}
        >
          Download PNG
        </Button>
        <ArrowLink href={result.image}>Open the image</ArrowLink>
      </Flex>
      {failed && (
        <Text
          as='p'
          css={theme({
            pt: 2,
            fontSize: 1,
            color: 'black60',
            textAlign: 'center'
          })}
        >
          {DOWNLOAD_FAILED}
        </Text>
      )}
    </>
  )
}

const NotFound = ({ postUrl }) => (
  <ToolSurface css={theme({ px: [3, 4], py: [4, 5], textAlign: 'center' })}>
    <Text css={theme({ fontWeight: 'bold' })}>
      This post is deleted or does not exist
    </Text>
    <Text as='p' css={theme({ pt: 2, fontSize: 1, color: 'black60' })}>
      X returned no public post for this link, so there is nothing to capture.
      Check that the link points to a single post and that the post is still up.
    </Text>
    <Flex css={theme({ pt: 3, justifyContent: 'center' })}>
      <ArrowLink href={postUrl}>Open the link on X</ArrowLink>
    </Flex>
  </ToolSurface>
)

export const resultStatus = (result, announced = {}) => {
  if (announced.result === result) return announced.text
  if (!result.found) return 'This post is deleted or does not exist.'
  return result.name
    ? `Screenshot ready: post by ${result.name}.`
    : 'Screenshot ready.'
}

export const ScreenshotResult = ({ result, postUrl, onStatus }) => (
  <Frame>
    {result.found
      ? (
        <Captured result={result} onStatus={onStatus} />
        )
      : (
        <NotFound postUrl={postUrl} />
        )}
  </Frame>
)
