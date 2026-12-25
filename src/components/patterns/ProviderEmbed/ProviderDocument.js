import React, { useEffect, useMemo, useRef, useState } from 'react'
import styled from 'styled-components'

import { RESIZE_MESSAGE_TYPE } from './document-runtime'
import {
  documentUrl,
  FRAME_MIN_HEIGHT,
  SANDBOX_PERMISSIONS
} from './document-url'
import { FRAME_ALLOW, FRAME_TITLE } from './provider-frame'

const Frame = styled('iframe')`
  display: block;
  width: 100%;
  min-height: ${FRAME_MIN_HEIGHT}px;
  border: 0;
  background: transparent;
`

const SizedFrame = ({ src, onHeight }) => {
  const frameRef = useRef(null)
  const [height, setHeight] = useState(null)

  useEffect(() => {
    const onMessage = ({ source, data }) => {
      if (!source || source !== frameRef.current?.contentWindow) return
      if (data?.type !== RESIZE_MESSAGE_TYPE) return
      const next = Number(data.height)
      if (!Number.isFinite(next) || next <= 0) return
      const reportedHeight = Math.ceil(next)
      setHeight(reportedHeight)
      onHeight?.(reportedHeight, src)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [onHeight, src])

  return (
    <Frame
      ref={frameRef}
      title={FRAME_TITLE}
      src={src}
      sandbox={SANDBOX_PERMISSIONS}
      allow={FRAME_ALLOW}
      loading='lazy'
      style={height ? { height } : undefined}
    />
  )
}

export const ProviderDocument = ({ html, scripts, onHeight }) => {
  const src = useMemo(() => documentUrl(html, scripts), [html, scripts])
  return <SizedFrame key={src} src={src} onHeight={onHeight} />
}
