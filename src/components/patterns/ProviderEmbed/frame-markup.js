import { escAttr } from 'helpers/link-card'

import { documentUrl, SANDBOX_PERMISSIONS } from './document-url'
import { FRAME_ALLOW, FRAME_TITLE } from './provider-frame'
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

const iframeOf = ({ style, ...attributes }) => {
  const entries = Object.entries({
    ...attributes,
    loading: 'lazy',
    style: cssOf({ maxWidth: '100%', ...style })
  })
  return `<iframe${entries.map(attributeOf).join('')}></iframe>`
}

const playerMarkup = ({ frame, wrapperStyle }) =>
  wrapperStyle
    ? `<div style="${escAttr(cssOf(wrapperStyle))}">${iframeOf(frame)}</div>`
    : iframeOf(frame)

export const frameMarkup = ({
  html,
  scripts,
  height = DEFAULT_FRAME_HEIGHT
}) => {
  const player = playerOf(html, scripts)
  if (player) return playerMarkup(player)
  return iframeOf({
    src: documentUrl(html, scripts),
    title: FRAME_TITLE,
    width: '100%',
    height,
    sandbox: SANDBOX_PERMISSIONS,
    allow: FRAME_ALLOW,
    style: { border: 0 }
  })
}
