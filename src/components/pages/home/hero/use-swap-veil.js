import { useCallback, useEffect, useRef, useState } from 'react'
import { speed } from 'theme'

export const VEIL_IN_MS = speed.normal
export const VEIL_HOLD_MS = speed.normal * 2

export const runVeiledSwap = (setVeiled, swap) => {
  setVeiled(true)
  const swapTimer = setTimeout(swap, VEIL_IN_MS)
  const revealTimer = setTimeout(
    () => setVeiled(false),
    VEIL_IN_MS + VEIL_HOLD_MS
  )
  return () => {
    clearTimeout(swapTimer)
    clearTimeout(revealTimer)
  }
}

export const useSwapVeil = () => {
  const [veiled, setVeiled] = useState(false)
  const cancel = useRef(() => {})

  const veilSwap = useCallback(
    swap => {
      cancel.current()
      cancel.current = runVeiledSwap(setVeiled, swap)
    },
    [setVeiled, cancel]
  )

  const clearVeil = useCallback(() => {
    cancel.current()
    setVeiled(false)
  }, [setVeiled, cancel])

  useEffect(() => () => cancel.current(), [cancel])

  return { veiled, veilSwap, clearVeil }
}
