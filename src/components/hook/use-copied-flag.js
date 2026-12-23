import { useEffect, useRef, useState } from 'react'

const COPIED_FEEDBACK_MS = 1500

export const useCopiedFlag = () => {
  const [isCopied, setIsCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const markCopied = () => {
    setIsCopied(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setIsCopied(false), COPIED_FEEDBACK_MS)
  }

  return [isCopied, markCopied]
}
