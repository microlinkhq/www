import { useCallback, useEffect, useRef, useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import { downloadScreenshot } from 'helpers/tweet-screenshot'

export const DOWNLOAD_EVENT = 'tweet screenshot download'
export const DOWNLOAD_FAILED =
  'The download did not start. Open the image and save it from there.'

export const useScreenshotDownload = ({ url, filename, onStatus }) => {
  const [isDownloading, setIsDownloading] = useState(false)
  const [failed, setFailed] = useState(false)
  const currentRef = useRef(url)

  useEffect(() => {
    currentRef.current = url
    setIsDownloading(false)
    setFailed(false)
  }, [url])

  const download = useCallback(async () => {
    trackEvent(DOWNLOAD_EVENT)
    setIsDownloading(true)
    setFailed(false)
    try {
      await downloadScreenshot(url, filename)
      if (currentRef.current === url) onStatus(`Saved ${filename}.`)
    } catch {
      if (currentRef.current !== url) return
      setFailed(true)
      onStatus(DOWNLOAD_FAILED)
    } finally {
      if (currentRef.current === url) setIsDownloading(false)
    }
  }, [url, filename, onStatus])

  return { isDownloading, failed, download }
}
