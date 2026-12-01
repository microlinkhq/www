import { useEffect } from 'react'

const PULSE_DELAY_MS = 3200
const PULSE_DURATION_MS = 5000

export const useAttractPulse = ({
  hasInteracted,
  setIsGlowing,
  setIsPulsing
}) => {
  useEffect(() => {
    if (hasInteracted) return

    const startTimer = setTimeout(() => {
      setIsGlowing(true)
      setIsPulsing(true)
    }, PULSE_DELAY_MS)
    const stopTimer = setTimeout(
      () => setIsPulsing(false),
      PULSE_DELAY_MS + PULSE_DURATION_MS
    )

    return () => {
      clearTimeout(startTimer)
      clearTimeout(stopTimer)
    }
  }, [hasInteracted, setIsGlowing, setIsPulsing])
}
