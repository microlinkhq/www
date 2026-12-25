import { escAttr } from 'helpers/link-card'

import {
  documentUrl,
  FRAME_MIN_HEIGHT,
  SANDBOX_PERMISSIONS
} from './document-url'
import { cappedWidthOf } from './frame-width'
import {
  EMBED_BOX_STYLE,
  EMBED_FRAME_STYLE,
  FRAME_ALLOW,
  FRAME_TITLE
} from './provider-frame'
import { playerOf } from './provider-player'

export const DEFAULT_FRAME_HEIGHT = 480

const kebabCase = property =>
  property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)

const cssOf = style =>
  Object.entries(style)
    .map(([property, value]) => `${kebabCase(property)}:${value}`)
    .join(';')

const attributeOf = ([name, value]) => {
  if (value === undefined || value === false) return ''
  return value === true
    ? ` ${name.toLowerCase()}`
    : ` ${name.toLowerCase()}="${escAttr(value)}"`
}

const previewStyleOf = (src, style) => {
  const cappedWidth = cappedWidthOf(src)
  return {
    ...EMBED_FRAME_STYLE,
    ...style,
    ...(cappedWidth && { maxWidth: cappedWidth })
  }
}

const iframeOf = ({ style, ...attributes }) => {
  const entries = Object.entries({
    ...attributes,
    loading: 'lazy',
    style: cssOf(previewStyleOf(attributes.src, style))
  })
  return `<iframe${entries.map(attributeOf).join('')}></iframe>`
}

const divOf = (style, content) =>
  `<div${attributeOf(['style', cssOf(style) || undefined])}>${content}</div>`

const OUT_OF_FLOW = /^(absolute|fixed)$/i

const playerMarkup = ({ frame, wrapperStyle }) => {
  const player = wrapperStyle
    ? divOf(wrapperStyle, iframeOf(frame))
    : iframeOf(frame)
  const leavesTheFlow = [frame.style, wrapperStyle].some(style =>
    OUT_OF_FLOW.test(style?.position)
  )
  return leavesTheFlow ? divOf(EMBED_BOX_STYLE, player) : player
}

const heightOf = (src, measuredFrame) =>
  measuredFrame?.src === src
    ? Math.max(measuredFrame.height, FRAME_MIN_HEIGHT)
    : DEFAULT_FRAME_HEIGHT

export const frameMarkup = ({ html, scripts, measuredFrame }) => {
  const player = playerOf(html, scripts)
  if (player) return playerMarkup(player)
  const src = documentUrl(html, scripts)
  return iframeOf({
    src,
    title: FRAME_TITLE,
    width: '100%',
    height: heightOf(src, measuredFrame),
    sandbox: SANDBOX_PERMISSIONS,
    allow: FRAME_ALLOW,
    style: { border: 0 }
  })
}
