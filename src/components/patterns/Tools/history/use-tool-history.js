import { useCallback, useEffect, useState } from 'react'

import { useLocalStorage } from 'components/hook/use-local-storage'

import {
  addHistoryEntry,
  dropExpiredEntries,
  removeHistoryEntries
} from './entries'

export const useToolHistory = (historyKey, limit) => {
  const [entries, setEntries] = useLocalStorage(historyKey, [])
  const [activeId, setActiveId] = useState(null)

  useEffect(() => {
    setEntries(dropExpiredEntries)
  }, [setEntries])

  const addEntry = useCallback(
    entry => setEntries(prev => addHistoryEntry(prev, entry, limit)),
    [setEntries, limit]
  )

  const removeEntries = useCallback(
    ids => {
      setEntries(prev => removeHistoryEntries(prev, ids))
      setActiveId(prev => (ids.includes(prev) ? null : prev))
    },
    [setEntries]
  )

  return { entries, activeId, setActiveId, addEntry, removeEntries }
}
