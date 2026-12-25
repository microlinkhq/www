import { documentRuntime } from './document-runtime'
import { FRAME_WIDTH_CSS } from './frame-width'

const BASE_URL = 'https://microlink.io/'

export const FRAME_MIN_HEIGHT = 240

export const SANDBOX_PERMISSIONS =
  'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation'

const documentHtml = (html, scripts) =>
  `<!doctype html><html><head><meta charset="utf-8"><base href="${BASE_URL}" target="_blank"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,-apple-system,sans-serif}body{position:relative;display:flex;flex-direction:column;align-items:center}body>div,body>figure,body>section{width:-moz-available;width:-webkit-fill-available;width:stretch}iframe,blockquote,img{max-width:100%}${FRAME_WIDTH_CSS}</style><script>${documentRuntime(
    scripts
  )}</script></head><body>${html}</body></html>`

const LONE_SURROGATE = /\p{Surrogate}/gu

export const documentUrl = (html, scripts) =>
  `data:text/html;charset=utf-8,${encodeURIComponent(
    documentHtml(html, scripts).replace(LONE_SURROGATE, '\uFFFD')
  )}`
