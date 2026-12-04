import { useEffect, useRef, useState } from 'react'

const EMPTY_SIZE = { width: 0, height: 0 }

export const subscribeToSize = (element, onSize) => {
  const Observer = globalThis.ResizeObserver
  if (!element || typeof Observer !== 'function') return () => {}
  const observer = new Observer(([entry]) => {
    onSize({
      width: entry.contentRect.width,
      height: entry.contentRect.height
    })
  })
  observer.observe(element)
  return () => observer.disconnect()
}

export const useElementSize = () => {
  const ref = useRef(null)
  const [size, setSize] = useState(EMPTY_SIZE)

  useEffect(() => subscribeToSize(ref.current, setSize), [])

  return [ref, size]
}
