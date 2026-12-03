import React from 'react'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import { Button } from 'components/elements/Button/Button'
import ArrowLink from 'components/patterns/ArrowLink'
import { useFocusOnMount } from 'components/hook/use-focus-on-mount'
import { DOWNLOAD_MODE, useVideoDownload } from './use-video-download'

const downloadingLabel = percent =>
  percent === null ? 'Downloading…' : `Downloading ${percent}%…`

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
  const { mode, isDownloading, percent, failed, download, trackDirect } =
    useVideoDownload({ url: video.url, size: video.size, filename, onStatus })
  const isDirect = mode === DOWNLOAD_MODE.direct

  return (
    <Flex
      css={theme({
        gap: 3,
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap'
      })}
    >
      {isDirect
        ? (
          <DirectDownload
            href={video.url}
            filename={filename}
            extension={extension}
            focus={failed}
            onClick={trackDirect}
          />
          )
        : (
          <Button
            type='button'
            variant='featured'
            loading={mode === DOWNLOAD_MODE.checking}
            disabled={isDownloading}
            onClick={download}
          >
            {isDownloading ? downloadingLabel(percent) : `Download ${extension}`}
          </Button>
          )}
      <ArrowLink href={video.url} onClick={trackDirect}>
        Open the file
      </ArrowLink>
    </Flex>
  )
}
