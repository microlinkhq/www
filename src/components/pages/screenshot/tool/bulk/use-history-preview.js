import { useCallback, useState } from 'react'

export const useHistoryPreview = () => {
  const [previewData, setPreviewData] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [previewViewport, setPreviewViewport] = useState({
    width: 1920,
    height: 1080
  })
  const [previewNerdStats, setPreviewNerdStats] = useState(null)
  const [previewMqlQuery, setPreviewMqlQuery] = useState(null)
  const [previewResponseData, setPreviewResponseData] = useState(null)
  const [showNerdStats, setShowNerdStats] = useState(false)

  const openPreview = useCallback(entry => {
    const { settings, screenshot } = entry
    setPreviewData({ screenshot })
    setPreviewUrl(settings.url)
    setPreviewViewport({
      width: Number(settings.customWidth) || 1920,
      height: Number(settings.customHeight) || 1080
    })
    setPreviewNerdStats(entry.nerdStats || null)
    setPreviewMqlQuery(entry.mqlQuery || null)
    setPreviewResponseData(entry.responseData || null)
  }, [])

  const clearPreview = useCallback(() => {
    setPreviewData(null)
    setPreviewNerdStats(null)
    setPreviewMqlQuery(null)
    setPreviewResponseData(null)
  }, [])

  return {
    previewData,
    previewUrl,
    previewViewport,
    previewNerdStats,
    previewMqlQuery,
    previewResponseData,
    showNerdStats,
    setShowNerdStats,
    openPreview,
    clearPreview
  }
}
