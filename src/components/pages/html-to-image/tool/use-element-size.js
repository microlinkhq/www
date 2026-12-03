import { useEffect, useRef, useState } from 'react'

const EMPTY_SIZE = { width: 0, height: 0 }

export const useElementSize = () => {
  const ref = useRef(null)
  const [size, setSize] = useState(EMPTY_SIZE)

  useEffect(() => {
    const element = ref.current
    const { ResizeObserver } = globalThis
    if (!element || !ResizeObserver) return
    const observer = new ResizeObserver(([entry]) =>
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height
      })
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, size]
}
