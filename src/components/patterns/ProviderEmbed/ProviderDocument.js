import React, { useEffect, useMemo, useRef, useState } from 'react'
import styled from 'styled-components'

import { attributesOf, FRAME_ALLOW, FRAME_TITLE } from './provider-frame'
import { FRAME_WIDTH_CSS } from './frame-width'
import { serializeEmbedScripts } from './embed-scripts'

const BASE_URL = 'https://microlink.io/'

const SANDBOX_PERMISSIONS =
  'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation'

const RESIZE_MESSAGE_TYPE = 'microlink-embed-resize'

const RESIZE_BRIDGE_SCRIPT = `(function(){var post=function(){try{var h=document.body?document.body.scrollHeight:document.documentElement.scrollHeight;parent.postMessage({type:'${RESIZE_MESSAGE_TYPE}',height:h},'*')}catch(e){}};post();if(typeof ResizeObserver!=='undefined'){new ResizeObserver(post).observe(document.documentElement);if(document.body)new ResizeObserver(post).observe(document.body)}setTimeout(post,500);setTimeout(post,1500);setTimeout(post,3500)})();`

const SCRIPT_TAG = /<script\b([^<>]*)>/gi

const withoutScheme = (src = '') => src.replace(/^https?:/i, '')

const scriptsMissingFrom = (html, scripts) => {
  const loaded = new Set(
    Array.from(html.matchAll(SCRIPT_TAG), ([, tag]) =>
      withoutScheme(attributesOf(tag).src)
    )
  )
  return [scripts ?? []]
    .flat()
    .filter(script => !loaded.has(withoutScheme(script?.src)))
}

const documentHtml = (html, scripts) =>
  `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE_URL}" target="_blank"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,-apple-system,sans-serif}body{position:relative;display:flex;flex-direction:column;align-items:center}body>:not(iframe,img,blockquote){box-sizing:border-box;width:100%;width:-moz-available;width:-webkit-fill-available;width:stretch}iframe,blockquote,img{max-width:100%}${FRAME_WIDTH_CSS}</style></head><body>${html}${serializeEmbedScripts(
    scriptsMissingFrom(html, scripts)
  )}<script>${RESIZE_BRIDGE_SCRIPT}</script></body></html>`

const LONE_SURROGATE = /\p{Surrogate}/gu

export const documentUrl = (html, scripts) =>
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
