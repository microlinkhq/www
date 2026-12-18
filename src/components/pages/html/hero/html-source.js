import { formatBytes } from 'components/pages/search/utils'
import { formatNumber } from 'helpers/format-number'

export const DISPLAY_CHAR_LIMIT = 40000
const FOLD_MIN_CHARS = 240
const INLINE_BLOCK =
  /(<(script|style)(?=[\s/>])[^>]*>)([\s\S]*?)(<\/\2(?=[\s/>])[^>]*>)/gi
const BETWEEN_TAGS = />\s*</g

const encoder = new TextEncoder()

export const byteLength = text => encoder.encode(text).length

const hiddenMarker = body => `/* ${formatBytes(byteLength(body))} hidden */`

export const foldInlineBlocks = html =>
  html.replace(INLINE_BLOCK, (block, open, tag, body, close) =>
    body.length < FOLD_MIN_CHARS
      ? block
      : `${open}${hiddenMarker(body)}${close}`
  )

export const breakBetweenTags = html => html.replace(BETWEEN_TAGS, '>\n<')

export const limitText = (text, limit) => {
  if (text.length <= limit) return { text, isTruncated: false }
  const lastBreak = text.lastIndexOf('\n', limit)
  return {
    text: text.slice(0, lastBreak > 0 ? lastBreak : limit),
    isTruncated: true
  }
}

export const htmlSourceView = (html, limit = DISPLAY_CHAR_LIMIT) =>
  limitText(breakBetweenTags(foldInlineBlocks(html)), limit)

export const toHtmlResult = (url, html) => ({
  url,
  html: html || '',
  bytes: byteLength(html || '')
})

export const sizeLabel = bytes => `${formatBytes(bytes)} total`

const lineCount = text => text.split('\n').length

export const shownLabel = text => `${formatNumber(lineCount(text))} lines shown`
