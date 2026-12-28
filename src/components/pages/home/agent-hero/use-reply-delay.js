import { prefersReducedMotion } from 'helpers/reduced-motion'
import { useEffect, useState } from 'react'

export const REPLY_DELAY_MS = 900

export const useReplyDelay = run => {
  const [replied, setReplied] = useState(run)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setReplied(run)
      return undefined
    }
    const timer = window.setTimeout(() => setReplied(run), REPLY_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [run])

  return replied === run || prefersReducedMotion()
}
