import { useCallback, useEffect, useState } from 'react'

const INITIAL_TIMING_MS = 14
const MAX_TIMING_MS = 25
const HISTORY_SIZE = 20

const randomTimingMs = () =>
  Math.floor(Math.random() * (MAX_TIMING_MS - INITIAL_TIMING_MS + 1)) +
  INITIAL_TIMING_MS

export const useRequestTimings = firstUrl => {
  const [timingMs, setTimingMs] = useState(INITIAL_TIMING_MS)
  const [timingUrl, setTimingUrl] = useState(firstUrl)
  const [timingHistory, setTimingHistory] = useState([
    { ms: INITIAL_TIMING_MS, url: firstUrl }
  ])

  useEffect(() => {
    const ms = randomTimingMs()
    setTimingMs(prev => (prev === INITIAL_TIMING_MS ? ms : prev))
    setTimingHistory(prev =>
      prev.map(entry =>
        entry.ms === INITIAL_TIMING_MS ? { ...entry, ms } : entry
      )
    )
  }, [])

  const onRequestTiming = useCallback((ms, url) => {
    setTimingMs(ms)
    setTimingUrl(url)
    setTimingHistory(prev =>
      [{ ms, url }, ...prev.filter(entry => entry.url !== url)].slice(
        0,
        HISTORY_SIZE
      )
    )
  }, [])

  return [{ timingMs, timingUrl, timingHistory }, onRequestTiming]
}
