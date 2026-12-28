import { prefersReducedMotion } from 'helpers/reduced-motion'
import { useEffect, useState } from 'react'

export const REPLY_DELAY_MS = 900

export const useReplyDelay = asked => {
  const [replied, setReplied] = useState(asked)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setReplied(asked)
      return undefined
    }
    const timer = window.setTimeout(() => setReplied(asked), REPLY_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [asked])

  return replied === asked
}
