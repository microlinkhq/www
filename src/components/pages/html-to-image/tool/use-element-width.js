import { useEffect, useRef, useState } from 'react'

export const useElementWidth = () => {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    const { ResizeObserver } = globalThis
    if (!element || !ResizeObserver) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return [ref, width]
}
