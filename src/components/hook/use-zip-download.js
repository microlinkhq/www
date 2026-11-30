import { useCallback, useRef, useState } from 'react'

import { ZIP_FAILED, getZipError, zipFiles } from 'helpers/zip-files'

const saveBlob = (blob, filename) => {
  const blobUrl = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(blobUrl)
}

export const useZipDownload = archiveName => {
  const [isZipping, setIsZipping] = useState(false)
  const [zipError, setZipError] = useState('')
  const currentRef = useRef(0)

  const clearZipStatus = useCallback(() => {
    currentRef.current += 1
    setIsZipping(false)
    setZipError('')
  }, [])

  const downloadZip = useCallback(
    async files => {
      if (files.length === 0) return
      clearZipStatus()
      const id = currentRef.current
      const finish = error => {
        if (id !== currentRef.current) return
        setIsZipping(false)
        setZipError(error)
      }

      setIsZipping(true)
      try {
        const { blob, failed } = await zipFiles(files)
        if (blob) saveBlob(blob, archiveName)
        finish(getZipError({ failed, total: files.length }))
      } catch {
        finish(ZIP_FAILED)
      }
    },
    [archiveName, clearZipStatus]
  )

  return { isZipping, zipError, downloadZip, clearZipStatus }
}
