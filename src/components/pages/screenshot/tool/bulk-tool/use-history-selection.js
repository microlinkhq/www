import { useCallback, useState } from 'react'

export const useHistorySelection = (history, setHistory) => {
  const [activeHistoryId, setActiveHistoryId] = useState(null)
  const [selectedIds, setSelectedIds] = useState([])

  const handleHistoryDelete = useCallback(
    id => {
      setHistory(prev => {
        const items = Array.isArray(prev) ? prev : []
        return items.filter(entry => entry.id !== id)
      })
      setActiveHistoryId(prev => (prev === id ? null : prev))
      setSelectedIds(prev => prev.filter(x => x !== id))
    },
    [setHistory]
  )

  const handleToggleSelect = useCallback(id => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }, [])

  const handleSelectAll = useCallback(() => {
    const entries = Array.isArray(history) ? history : []
    setSelectedIds(entries.map(e => e.id))
  }, [history])

  const handleDeselectAll = useCallback(() => {
    setSelectedIds([])
  }, [])

  return {
    activeHistoryId,
    setActiveHistoryId,
    selectedIds,
    setSelectedIds,
    handleHistoryDelete,
    handleToggleSelect,
    handleSelectAll,
    handleDeselectAll
  }
}
