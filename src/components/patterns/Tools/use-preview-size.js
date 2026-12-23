/* global ResizeObserver */

import { useEffect, useRef, useState } from 'react'

const CARD_HORIZONTAL_PADDING = 32
const SCROLL_AREA_VERTICAL_PADDING = 32

export const usePreviewSize = ({
  viewportWidth,
  viewportHeight,
  maxPreviewHeight,
  showNerdStats
}) => {
  const viewportCardRef = useRef(null)
  const scrollAreaRef = useRef(null)
  const [actualWidth, setActualWidth] = useState(0)

  useEffect(() => {
    if (showNerdStats && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0
    }
  }, [showNerdStats])

  useEffect(() => {
    if (!viewportCardRef.current) return

    const updateWidth = () => {
      if (viewportCardRef.current) {
        setActualWidth(
          viewportCardRef.current.offsetWidth - CARD_HORIZONTAL_PADDING
        )
      }
    }

    updateWidth()

    const resizeObserver = new ResizeObserver(updateWidth)
    resizeObserver.observe(viewportCardRef.current)

    return () => resizeObserver.disconnect()
  }, [])

  const maxWidthScaled = (viewportWidth * 2) / 3
  const maxWidth = maxWidthScaled > actualWidth ? actualWidth : maxWidthScaled

  const fractionLost = (viewportWidth - maxWidth) / viewportWidth
  const maxHeightScaled =
    viewportHeight != null
      ? viewportHeight - viewportHeight * fractionLost
      : maxPreviewHeight
  const maxHeight =
    maxHeightScaled > maxPreviewHeight ? maxPreviewHeight : maxHeightScaled

  return {
    viewportCardRef,
    scrollAreaRef,
    maxWidth,
    maxHeight,
    containerHeight: maxHeight + SCROLL_AREA_VERTICAL_PADDING
  }
}
