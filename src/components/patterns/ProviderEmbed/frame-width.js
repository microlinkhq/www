const FRAME_WIDTH_FIXES = [
  { src: 'https://www.nytimes.com/svc/oembed/', maxWidth: '440px' }
]

export const FRAME_WIDTH_CSS = FRAME_WIDTH_FIXES.map(
  ({ src, maxWidth }) =>
    `iframe[src^="${src}"]{max-width:min(100%,${maxWidth})!important}`
).join('')
