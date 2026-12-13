import { headerRows } from 'helpers/response-headers'
import { timingBars } from './timing-bars'

const headersText = headers =>
  headerRows(headers)
    .map(({ k, v }) => `${k}: ${v}`)
    .join('\n')

const timingText = headers =>
  timingBars(headers)
    .map(({ name, dur, share }) => `${name}  ${dur} (${share})`)
    .join('\n')

const COPY_SOURCES = {
  browser: { label: 'Copy API URL', text: ({ apiUrl }) => apiUrl },
  code: { label: 'Copy code', text: ({ code }) => code },
  prompt: { label: 'Copy prompt', text: ({ prompt }) => prompt },
  data: { label: 'Copy data', text: ({ response }) => response },
  headers: {
    label: 'Copy headers',
    text: ({ headers }) => headersText(headers)
  },
  timing: { label: 'Copy timing', text: ({ headers }) => timingText(headers) }
}

export const tabCopy = (tab, content) => {
  const { label, text } = COPY_SOURCES[tab]
  return { label, text: text(content) || null }
}
