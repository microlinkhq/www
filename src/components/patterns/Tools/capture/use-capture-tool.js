import { useState } from 'react'

import { useForcedError } from 'components/hook/use-forced-error'
import { buildSdkQuery } from 'components/patterns/NerdStats/NerdStats'
import { createHistoryEntry } from 'components/patterns/Tools/history/create-entry'
import { useToolHistory } from 'components/patterns/Tools/history/use-tool-history'
import { getResponseDetails } from 'components/patterns/Tools/response-details'
import { normalizeApiError } from 'helpers/api-error'
import microlink from 'helpers/microlink'

const MAX_HISTORY_ITEMS = 12

export const useCaptureTool = ({
  historyKey,
  initialOptions,
  getRequestOptions,
  getAssets,
  toSettings,
  fromSettings,
  errorMessage,
  onGenerate
}) => {
  const [options, setOptions] = useState(initialOptions)
  const [requested, setRequested] = useState(initialOptions)
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [requestError, setRequestError] = useState(null)
  const error = useForcedError(requestError)
  const [showNerdStats, setShowNerdStats] = useState(false)
  const { entries, activeId, setActiveId, addEntry, removeEntries } =
    useToolHistory(historyKey, MAX_HISTORY_ITEMS)

  const saveResult = async (url, { data, ...details }) => {
    const assets = getAssets(data ?? {})
    if (!assets) return
    const entry = await createHistoryEntry({
      assets,
      details,
      settings: { url, ...toSettings(options) }
    })
    addEntry(entry)
    setActiveId(entry.id)
  }

  const generate = async url => {
    onGenerate()
    setRequested({ ...options, url })
    setIsLoading(true)
    setRequestError(null)
    setResult(null)
    setShowNerdStats(false)

    try {
      const requestOptions = getRequestOptions(options)
      const mqlQuery = buildSdkQuery(url, requestOptions)
      const response = await microlink.request(url, requestOptions)
      const { nerdStats, responseData } = getResponseDetails(response)
      const nextResult = {
        data: response.data,
        nerdStats,
        mqlQuery,
        responseData
      }
      setResult(nextResult)
      await saveResult(url, nextResult)
    } catch (err) {
      setRequestError(normalizeApiError.fromMql(err, errorMessage))
    } finally {
      setIsLoading(false)
    }
  }

  const openEntry = entry => {
    const saved = { url: entry.settings.url, ...fromSettings(entry.settings) }
    setOptions(saved)
    setRequested(saved)
    setResult({
      data: entry,
      nerdStats: entry.nerdStats,
      mqlQuery: entry.mqlQuery,
      responseData: entry.responseData
    })
    setRequestError(null)
    setActiveId(entry.id)
  }

  return {
    panel: { options, setOptions, onSubmit: generate, isLoading },
    requested,
    preview: {
      ...result,
      isLoading,
      error,
      onRetry: () => {
        if (requested.url) generate(requested.url)
      },
      url: requested.url,
      showNerdStats,
      onToggleNerdStats: () => setShowNerdStats(prev => !prev)
    },
    history: {
      entries,
      activeId,
      onSelect: openEntry,
      onDelete: id => removeEntries([id]),
      disabled: isLoading
    }
  }
}
