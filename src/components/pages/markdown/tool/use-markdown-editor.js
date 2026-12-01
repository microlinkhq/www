import { useCallback, useEffect, useRef, useState } from 'react'

const SAVED_STATE_DURATION_MS = 1500

export const useMarkdownEditor = ({ markdown, persistEdits }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editedMarkdown, setEditedMarkdown] = useState('')
  const [saveState, setSaveState] = useState(null)
  const [showUnsavedModal, setShowUnsavedModal] = useState(false)
  const pendingActionRef = useRef(null)

  const hasUnsavedEdits = isEditing && editedMarkdown !== markdown

  const exitEditMode = useCallback(() => {
    setIsEditing(false)
    setSaveState(null)
  }, [])

  const runOrConfirm = useCallback(
    action => {
      if (hasUnsavedEdits) {
        pendingActionRef.current = action
        setShowUnsavedModal(true)
        return
      }
      action()
    },
    [hasUnsavedEdits]
  )

  const handleModalSave = useCallback(() => {
    persistEdits(editedMarkdown)
    exitEditMode()
    setShowUnsavedModal(false)
    const action = pendingActionRef.current
    pendingActionRef.current = null
    if (action) action()
  }, [persistEdits, editedMarkdown, exitEditMode])

  const handleModalDiscard = useCallback(() => {
    exitEditMode()
    setShowUnsavedModal(false)
    const action = pendingActionRef.current
    pendingActionRef.current = null
    if (action) action()
  }, [exitEditMode])

  const handleModalClose = useCallback(() => {
    setShowUnsavedModal(false)
    pendingActionRef.current = null
  }, [])

  const markdownRef = useRef(markdown)

  useEffect(() => {
    markdownRef.current = markdown
  }, [markdown])

  const handleToggleEdit = useCallback(() => {
    if (isEditing) {
      if (hasUnsavedEdits) {
        pendingActionRef.current = null
        setShowUnsavedModal(true)
        return
      }
      exitEditMode()
      return
    }
    setEditedMarkdown(markdownRef.current || '')
    setSaveState(null)
    setIsEditing(true)
  }, [isEditing, hasUnsavedEdits, exitEditMode])

  const handleEditChange = useCallback(val => {
    setEditedMarkdown(val)
    setSaveState(null)
  }, [])

  const handleSave = useCallback(() => {
    persistEdits(editedMarkdown)
    setSaveState('saved')
    setTimeout(() => setSaveState(null), SAVED_STATE_DURATION_MS)
  }, [persistEdits, editedMarkdown])

  return {
    isEditing,
    editedMarkdown,
    saveState,
    showUnsavedModal,
    exitEditMode,
    runOrConfirm,
    handleModalSave,
    handleModalDiscard,
    handleModalClose,
    handleToggleEdit,
    handleEditChange,
    handleSave
  }
}
