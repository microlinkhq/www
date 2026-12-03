import { useCallback, useEffect, useRef, useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import {
  VideoTooBigError,
  bufferVideo,
  canBuffer,
  saveBlob
} from 'helpers/video-downloader'

export const DOWNLOAD_MODE = {
  checking: 'checking',
  buffered: 'buffered',
  direct: 'direct'
}

export const DOWNLOAD_FAILURE = {
  stopped: 'stopped',
  tooBig: 'tooBig'
}

export const useVideoDownload = ({ url, size, filename, onStatus }) => {
  const [mode, setMode] = useState(DOWNLOAD_MODE.checking)
  const [isDownloading, setIsDownloading] = useState(false)
  const [percent, setPercent] = useState(null)
  const [failure, setFailure] = useState(null)
  const controllerRef = useRef(null)

  useEffect(() => {
    const probe = new AbortController()
    setMode(DOWNLOAD_MODE.checking)
    setIsDownloading(false)
    setPercent(null)
    setFailure(null)
    canBuffer(url, { size, signal: probe.signal }).then(buffered => {
      if (probe.signal.aborted) return
      setMode(buffered ? DOWNLOAD_MODE.buffered : DOWNLOAD_MODE.direct)
    })
    return () => {
      probe.abort()
      controllerRef.current?.abort()
    }
  }, [url, size])

  const download = useCallback(async () => {
    trackEvent('video downloader download')
    const controller = new AbortController()
    controllerRef.current = controller
    setIsDownloading(true)
    setPercent(null)
    try {
      const blob = await bufferVideo(url, {
        size,
        signal: controller.signal,
        onProgress: setPercent
      })
      if (controller.signal.aborted) return
      saveBlob(blob, filename)
      onStatus(`Saved ${filename}.`)
    } catch (error) {
      if (controller.signal.aborted) return
      setFailure(
        error instanceof VideoTooBigError
          ? DOWNLOAD_FAILURE.tooBig
          : DOWNLOAD_FAILURE.stopped
      )
      setMode(DOWNLOAD_MODE.direct)
      onStatus('The download stopped. Press Download again to open the file.')
    } finally {
      if (!controller.signal.aborted) setIsDownloading(false)
    }
  }, [url, size, filename, onStatus])

  const trackDirect = useCallback(
    () => trackEvent('video downloader open file'),
    []
  )

  return { mode, isDownloading, percent, failure, download, trackDirect }
}
