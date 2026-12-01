import { useCallback, useState } from 'react'

import { getBatchTotals } from './batch-results'

export const useBatch = () => {
  const [bulkState, setBulkState] = useState('idle')
  const [bulkProgress, setBulkProgress] = useState({
    current: 0,
    total: 0,
    currentUrl: ''
  })
  const [bulkResults, setBulkResults] = useState([])
  const [bulkTotalMs, setBulkTotalMs] = useState(null)
  const [bulkTotalBytes, setBulkTotalBytes] = useState(null)

  const clearBatch = useCallback((state, total) => {
    setBulkState(state)
    setBulkProgress({ current: 0, total, currentUrl: '' })
    setBulkResults([])
    setBulkTotalMs(null)
    setBulkTotalBytes(null)
  }, [])

  const startBatch = useCallback(
    total => clearBatch('processing', total),
    [clearBatch]
  )

  const resetBatch = useCallback(() => clearBatch('idle', 0), [clearBatch])

  const finishBatch = useCallback(results => {
    const { totalMs, totalBytes } = getBatchTotals(results)
    setBulkTotalMs(totalMs)
    setBulkTotalBytes(totalBytes)
    setBulkState('done')
  }, [])

  return {
    bulkState,
    setBulkState,
    bulkProgress,
    setBulkProgress,
    bulkResults,
    setBulkResults,
    bulkTotalMs,
    setBulkTotalMs,
    bulkTotalBytes,
    startBatch,
    resetBatch,
    finishBatch
  }
}
