import SAVED_MARKDOWN from './saved-markdown.json'
import SAVED_HTML from './saved-html.json'
import SAVED_TEXT from './saved-text.json'
import SAVED_PDF from './saved-pdf.json'

export const MAX_SOURCE_LENGTH = 30000

const TRUNCATION_MARK = '\n…'

const READERS = {
  markdown: data => data.markdown,
  html: data => data.html,
  text: data => data.text,
  pdf: data => data.pdf?.url
}

const isReadable = content => typeof content === 'string' && content !== ''

export const truncateSource = source =>
  source.length > MAX_SOURCE_LENGTH
    ? source.slice(0, MAX_SOURCE_LENGTH) + TRUNCATION_MARK
    : source

export const conversionResult = (url, format, data) => {
  const content = data ? READERS[format](data) : undefined
  return isReadable(content) ? { url, format, content } : null
}

const SAVED_RESULTS = [
  conversionResult(SAVED_MARKDOWN.url, 'markdown', SAVED_MARKDOWN),
  conversionResult(SAVED_HTML.url, 'html', SAVED_HTML),
  conversionResult(SAVED_TEXT.url, 'text', SAVED_TEXT),
  conversionResult(SAVED_PDF.url, 'pdf', SAVED_PDF)
]

export const savedResultOf = url =>
  SAVED_RESULTS.find(result => result.url === url)
