import { useState } from 'react'

import { useToolHistory } from 'components/patterns/Tools/history/use-tool-history'

export const MAX_HISTORY_ITEMS = 50

export const useBulkHistory = historyKey => {
  const { removeEntries, ...history } = useToolHistory(
    historyKey,
    MAX_HISTORY_ITEMS
  )
  const [selectedIds, setSelectedIds] = useState([])

  return {
    ...history,
    selectedIds,
    setSelectedIds,
    selectAll: () => setSelectedIds(history.entries.map(({ id }) => id)),
    toggleSelected: id =>
      setSelectedIds(prev =>
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      ),
    removeEntries: ids => {
      removeEntries(ids)
      setSelectedIds(prev => prev.filter(id => !ids.includes(id)))
    }
  }
}
