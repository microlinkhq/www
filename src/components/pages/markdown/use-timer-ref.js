import { useEffect, useRef } from 'react'

export const useTimerRef = () => {
  const timerRef = useRef(null)
  useEffect(() => () => clearTimeout(timerRef.current), [])
  return timerRef
}
