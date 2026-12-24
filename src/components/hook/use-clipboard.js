import Notification from 'components/elements/Notification/Notification'
import { copyText } from 'helpers/copy-text'
import React, { useState, useCallback, useEffect, useRef } from 'react'

const TOAST_MS = 1500

export const useClipboard = () => {
  const [isCopied, setIsCopied] = useState(false)
  const [text, setText] = useState('')
  const timerRef = useRef(null)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  const toClipboard = useCallback(async ({ copy, text }) => {
    setIsCopied(false)
    const copied = await copyText(copy)
    if (!copied) return false

    clearTimeout(timerRef.current)
    setText(text)
    setIsCopied(true)
    timerRef.current = setTimeout(() => setIsCopied(false), TOAST_MS)
    return true
  }, [])

  const ClipboardComponent = useCallback(() => {
    return isCopied ? <Notification.Success>{text}</Notification.Success> : null
  }, [isCopied, text])

  return [ClipboardComponent, toClipboard]
}
