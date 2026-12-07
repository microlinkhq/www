import { useCallback, useEffect, useRef, useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import { downloadScreenshot } from 'helpers/tweet-screenshot'

export const DOWNLOAD_EVENT = 'tweet screenshot download'
export const DOWNLOAD_FAILED =
  'The download did not start. Open the image and save it from there.'

export const useScreenshotDownload = ({ url, filename, onStatus }) => {
  const [isDownloading, setIsDownloading] = useState(false)
  const [failed, setFailed] = useState(false)
  const mountedRef = useRef(false)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const download = useCallback(async () => {
    trackEvent(DOWNLOAD_EVENT)
    setIsDownloading(true)
    setFailed(false)
    try {
      await downloadScreenshot(url, filename)
      if (mountedRef.current) onStatus(`Saved ${filename}.`)
    } catch {
      setFailed(true)
      if (mountedRef.current) onStatus(DOWNLOAD_FAILED)
    } finally {
      setIsDownloading(false)
    }
  }, [url, filename, onStatus])

  return { isDownloading, failed, download }
}
