import React, { useEffect, useMemo, useRef, useState } from 'react'
import styled from 'styled-components'

import { documentRuntime, RESIZE_MESSAGE_TYPE } from './document-runtime'
import { FRAME_ALLOW, FRAME_TITLE } from './provider-frame'
import { FRAME_WIDTH_CSS } from './frame-width'

const BASE_URL = 'https://microlink.io/'

const SANDBOX_PERMISSIONS =
  'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation'

const documentHtml = (html, scripts) =>
  `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE_URL}" target="_blank"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,-apple-system,sans-serif}body{position:relative;display:flex;flex-direction:column;align-items:center}body>div,body>figure,body>section{width:-moz-available;width:-webkit-fill-available;width:stretch}iframe,blockquote,img{max-width:100%}${FRAME_WIDTH_CSS}</style><script>${documentRuntime(
    scripts
  )}</script></head><body>${html}</body></html>`

const LONE_SURROGATE = /\p{Surrogate}/gu

const documentUrl = (html, scripts) =>
  `data:text/html;charset=utf-8,${encodeURIComponent(
    documentHtml(html, scripts).replace(LONE_SURROGATE, '\uFFFD')
  )}`

const Frame = styled('iframe')`
  display: block;
  width: 100%;
  min-height: 240px;
  border: 0;
  background: transparent;
`

const SizedFrame = ({ src }) => {
  const frameRef = useRef(null)
  const [height, setHeight] = useState(null)

  useEffect(() => {
    const onMessage = ({ source, data }) => {
      if (!source || source !== frameRef.current?.contentWindow) return
      if (data?.type !== RESIZE_MESSAGE_TYPE) return
      const next = Number(data.height)
      if (Number.isFinite(next) && next > 0) setHeight(Math.ceil(next))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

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

export const ProviderDocument = ({ html, scripts }) => {
  const src = useMemo(() => documentUrl(html, scripts), [html, scripts])
  return <SizedFrame key={src} src={src} />
}
