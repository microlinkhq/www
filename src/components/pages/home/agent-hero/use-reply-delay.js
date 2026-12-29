import { prefersReducedMotion } from 'helpers/reduced-motion'
import { useEffect, useState } from 'react'

export const REPLY_DELAY_MS = 900

export const useReplyDelay = run => {
  const [completed] = useState(() => new WeakSet([run]))
  const [, setLast] = useState(run)

  useEffect(() => {
    if (completed.has(run)) return undefined
    if (prefersReducedMotion()) {
      completed.add(run)
      return undefined
    }
    const timer = window.setTimeout(() => {
      completed.add(run)
      setLast(run)
    }, REPLY_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [completed, run])

  return completed.has(run) || prefersReducedMotion()
}
