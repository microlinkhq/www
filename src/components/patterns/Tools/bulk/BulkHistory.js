import React, { useEffect, useState } from 'react'

import { HistoryPanel } from './HistoryPanel'
import { HistoryToolbar } from './HistoryToolbar'
import { useConfirmationTimeout } from './use-confirmation-timeout'
import { useScrollToNewest } from './use-scroll-to-newest'

export const BulkHistory = ({
  title,
  listLabel,
  itemsName,
  confirmingStyle,
  Entry,
  entries,
  activeId,
  onSelect,
  onDelete,
  disabled,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onDownloadZip,
  onDeleteSelected,
  isZipping,
  zipError
}) => {
  const scrollRef = useScrollToNewest(entries)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  useConfirmationTimeout({ confirmingDelete, setConfirmingDelete })

  useEffect(() => {
    setConfirmingDelete(false)
  }, [selectedIds])

  if (entries.length === 0) return null

  return (
    <HistoryPanel
      title={title}
      listLabel={listLabel}
      entriesCount={entries.length}
      zipError={zipError}
      scrollRef={scrollRef}
      toolbar={
        <HistoryToolbar
          itemsName={itemsName}
          entriesCount={entries.length}
          selectedCount={selectedIds.length}
          confirmingDelete={confirmingDelete}
          setConfirmingDelete={setConfirmingDelete}
          confirmingStyle={confirmingStyle}
          disabled={disabled}
          onSelectAll={onSelectAll}
          onDeselectAll={onDeselectAll}
          onDownloadZip={onDownloadZip}
          onDeleteSelected={onDeleteSelected}
          isZipping={isZipping}
        />
      }
    >
      {entries.map(entry => (
        <Entry
          key={entry.id}
          entry={entry}
          isActive={entry.id === activeId}
          isSelected={selectedIds.includes(entry.id)}
          disabled={disabled}
          onSelect={onSelect}
          onDelete={onDelete}
          onToggleSelect={onToggleSelect}
        />
      ))}
    </HistoryPanel>
  )
}
