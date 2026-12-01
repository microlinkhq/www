import { useState, useRef, useEffect } from 'react'

const COUNTER_DURATION_MS = 900
const COUNTER_STEPS = 20

export const useAnimatedCount = target => {
  const [display, setDisplay] = useState(target)
  const prevRef = useRef(target)
  useEffect(() => {
    const from = prevRef.current
    if (target === 0 || target === from) {
      setDisplay(target)
      prevRef.current = target
      return
    }
    const diff = target - from
    let step = 0
    const interval = setInterval(() => {
      step++
      if (step >= COUNTER_STEPS) {
        setDisplay(target)
        prevRef.current = target
        clearInterval(interval)
      } else {
        const progress = step / COUNTER_STEPS
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(Math.round(from + diff * eased))
      }
    }, COUNTER_DURATION_MS / COUNTER_STEPS)
    return () => clearInterval(interval)
  }, [target])
  return display
}
