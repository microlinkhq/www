const FRAME_WIDTH_FIXES = [
  { src: 'https://www.nytimes.com/svc/oembed/', maxWidth: '440px' }
]

const cappedAt = maxWidth => `min(100%,${maxWidth})`

export const FRAME_WIDTH_CSS = FRAME_WIDTH_FIXES.map(
  ({ src, maxWidth }) =>
    `iframe[src^="${src}"]{max-width:${cappedAt(maxWidth)}!important}`
).join('')

export const cappedWidthOf = url => {
  const fix = FRAME_WIDTH_FIXES.find(({ src }) => url.startsWith(src))
  return fix && cappedAt(fix.maxWidth)
}
