import React from 'react'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import ArrowLink from 'components/patterns/ArrowLink'
import { useFocusOnMount } from 'components/hook/use-focus-on-mount'
import {
  DOWNLOAD_FAILURE,
  DOWNLOAD_MODE,
  useVideoDownload
} from './use-video-download'

const downloadingLabel = percent =>
  percent === null ? 'Downloading…' : `Downloading ${percent}%…`

const FAILURE_HINT = {
  [DOWNLOAD_FAILURE.stopped]:
    'The download stopped in the browser. Press Download again to open the file directly.',
  [DOWNLOAD_FAILURE.tooBig]:
    'This video is too big to download in the browser. Press Download again to open the file directly.'
}

const DIRECT_HINT = 'This host only lets the browser open the file directly.'

const SaveAsHint = ({ failure }) => (
  <Text as='p' css={theme({ pt: 3, fontSize: 1, color: 'black60' })}>
    {failure ? FAILURE_HINT[failure] : DIRECT_HINT} If it plays in a new tab,
    right-click the video and choose <b>Save video as…</b>
  </Text>
)

const DirectDownload = ({ href, filename, extension, focus, onClick }) => {
  const ref = useFocusOnMount(focus)
  return (
    <Button
      as='a'
      ref={ref}
      variant='featured'
      href={href}
      download={filename}
      target='_blank'
      rel='noopener noreferrer'
      onClick={onClick}
    >
      Download {extension}
    </Button>
  )
}

export const DownloadActions = ({ video, filename, onStatus }) => {
  const extension = filename.split('.').pop().toUpperCase()
  const { mode, isDownloading, percent, failure, download, trackDirect } =
    useVideoDownload({ url: video.url, size: video.size, filename, onStatus })
  const isDirect = mode === DOWNLOAD_MODE.direct

  return (
    <>
      <Flex
        css={theme({
          pt: 3,
          gap: 3,
          alignItems: 'center',
          flexWrap: 'wrap'
        })}
      >
        {isDirect
          ? (
            <DirectDownload
              href={video.url}
              filename={filename}
              extension={extension}
              focus={Boolean(failure)}
              onClick={trackDirect}
            />
            )
          : (
            <Button
              type='button'
              variant='featured'
              disabled={mode === DOWNLOAD_MODE.checking || isDownloading}
              onClick={download}
            >
              {isDownloading
                ? downloadingLabel(percent)
                : `Download ${extension}`}
            </Button>
            )}
        <ArrowLink href={video.url} onClick={trackDirect}>
          Open the file
        </ArrowLink>
      </Flex>
      {isDirect && <SaveAsHint failure={failure} />}
    </>
  )
}
