import { useCallback, useEffect, useRef, useState } from 'react'

export const HINT_VISIBLE_MS = 3500
export const HINT_LEAVING_MS = 240

export const useEditHint = data => {
  const [editHint, setEditHint] = useState('idle')
  const [prevData, setPrevData] = useState(data)
  const shownForRef = useRef()
  const timerRef = useRef(null)

  if (data !== prevData) {
    setPrevData(data)
    setEditHint('idle')
  }

  useEffect(() => () => clearTimeout(timerRef.current), [data])

  const showEditHint = useCallback(() => {
    if (shownForRef.current === data) return
    shownForRef.current = data
    setEditHint('visible')
    timerRef.current = setTimeout(() => {
      setEditHint('leaving')
      timerRef.current = setTimeout(() => {
        setEditHint('idle')
        timerRef.current = null
      }, HINT_LEAVING_MS)
    }, HINT_VISIBLE_MS)
  }, [data])

  return { editHint, showEditHint }
}
