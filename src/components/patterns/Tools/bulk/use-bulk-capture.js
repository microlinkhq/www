import { useState } from 'react'

import { useZipDownload } from 'components/hook/use-zip-download'
import { buildSdkQuery } from 'components/patterns/NerdStats/NerdStats'
import { createHistoryEntry } from 'components/patterns/Tools/history/create-entry'
import { getResponseDetails } from 'components/patterns/Tools/response-details'
import { isRateLimited, normalizeApiError } from 'helpers/api-error'
import microlink from 'helpers/microlink'
import { uniqueNames } from 'helpers/unique-names'

import { createSkippedResult } from './batch-results'
import { useBulkHistory } from './use-bulk-history'

const THUMBNAIL_SIZE = 80
const THUMBNAIL_QUALITY = 0.8

export const useBulkCapture = (
  {
    historyKey,
    zipName,
    initialOptions,
    assetKey,
    getRequestOptions,
    getAssets,
    toSettings,
    getFileName,
    getFileExtension,
    missingMessage,
    errorMessage,
    onGenerate
  },
  batch
) => {
  const [options, setOptions] = useState(initialOptions)
  const [previewEntry, setPreviewEntry] = useState(null)
  const history = useBulkHistory(historyKey)
  const { isZipping, zipError, downloadZip, clearZipStatus } =
    useZipDownload(zipName)

  const downloadEntries = entries => {
    const names = uniqueNames(
      entries.map(({ settings }) => getFileName(settings.url))
    )
    return downloadZip(
      entries.map((entry, index) => ({
        url: entry[assetKey]?.url,
        filename: `${names[index]}.${getFileExtension(entry.settings)}`
      }))
    )
  }

  const generate = async urls => {
    onGenerate(urls)
    batch.startBatch(urls.length)
    clearZipStatus()
    setPreviewEntry(null)

    const results = []
    const newEntries = []
    let hitRateLimit = false

    const addResult = result => {
      results.push(result)
      batch.setBulkResults([...results])
    }

    for (const [index, url] of urls.entries()) {
      batch.setBulkProgress({
        current: index + 1,
        total: urls.length,
        currentUrl: url
      })

      if (hitRateLimit) {
        addResult(createSkippedResult(url))
        continue
      }

      const startedAt = Date.now()
      try {
        const requestOptions = getRequestOptions(options)
        const mqlQuery = buildSdkQuery(url, requestOptions)
        const response = await microlink.request(url, requestOptions)
        const duration = Date.now() - startedAt
        const details = { ...getResponseDetails(response), mqlQuery }
        const assets = getAssets(response.data ?? {})

        if (!assets) {
          addResult({
            url,
            success: false,
            duration,
            error: { message: missingMessage }
          })
          continue
        }

        addResult({
          url,
          success: true,
          duration,
          sizePretty: assets[assetKey].size_pretty,
          sizeBytes: assets[assetKey].size
        })
        const entry = await createHistoryEntry({
          id: `${Date.now()}-${index}`,
          assets,
          details,
          settings: { url, ...toSettings(options) },
          thumbnailArgs: [THUMBNAIL_SIZE, THUMBNAIL_QUALITY]
        })
        history.addEntry(entry)
        newEntries.push(entry)
      } catch (err) {
        const error = normalizeApiError.fromMql(err, errorMessage)
        hitRateLimit = isRateLimited(error.code)
        addResult({
          url,
          success: false,
          duration: Date.now() - startedAt,
          error
        })
      }
    }

    batch.finishBatch(results)
    history.setSelectedIds(newEntries.map(({ id }) => id))

    if (results.length > 0 && results.every(({ success }) => success)) {
      await downloadEntries(newEntries)
    }
  }

  const isLoading = batch.bulkState === 'processing'
  const zip = {
    isZipping,
    zipError,
    onDownloadZip: () =>
      downloadEntries(
        history.entries.filter(({ id }) => history.selectedIds.includes(id))
      )
  }

  return {
    panel: {
      options,
      setOptions,
      onSubmit: generate,
      isLoading,
      bulkProgress: batch.bulkProgress
    },
    preview: {
      ...zip,
      bulkState: batch.bulkState,
      bulkProgress: batch.bulkProgress,
      bulkResults: batch.bulkResults,
      bulkTotalMs: batch.bulkTotalMs,
      bulkTotalBytes: batch.bulkTotalBytes,
      onReset: () => {
        batch.resetBatch()
        clearZipStatus()
        setPreviewEntry(null)
      }
    },
    previewEntry,
    history: {
      ...zip,
      entries: history.entries,
      activeId: history.activeId,
      selectedIds: history.selectedIds,
      disabled: isLoading,
      onSelect: entry => {
        history.setActiveId(entry.id)
        setPreviewEntry(entry)
      },
      onDelete: id => history.removeEntries([id]),
      onDeleteSelected: () => history.removeEntries(history.selectedIds),
      onToggleSelect: history.toggleSelected,
      onSelectAll: history.selectAll,
      onDeselectAll: () => history.setSelectedIds([])
    }
  }
}
