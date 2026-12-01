import { useEffect, useRef } from 'react'

const CONFIRMATION_TIMEOUT_MS = 3000

export const useConfirmationTimeout = ({
  confirmingDelete,
  setConfirmingDelete
}) => {
  const confirmTimerRef = useRef(null)

  useEffect(() => {
    if (!confirmingDelete) return
    confirmTimerRef.current = setTimeout(
      () => setConfirmingDelete(false),
      CONFIRMATION_TIMEOUT_MS
    )
    return () => clearTimeout(confirmTimerRef.current)
  }, [confirmingDelete, setConfirmingDelete])
}
