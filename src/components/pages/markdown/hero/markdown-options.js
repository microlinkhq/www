import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

const dropWhenOff = name => on => on ? {} : { markdown: { [name]: false } }

export const MARKDOWN_TOGGLES = [
  {
    name: 'toc',
    label: 'Table of contents',
    defaultValue: true,
    params: dropWhenOff('toc'),
    disabledWhen: values => values.chunk === true
  },
  {
    name: 'images',
    label: 'Images',
    defaultValue: true,
    params: dropWhenOff('images')
  },
  {
    name: 'links',
    label: 'Link URLs',
    defaultValue: true,
    params: dropWhenOff('links')
  },
  {
    name: 'chunk',
    label: 'Chunks',
    defaultValue: false,
    params: on => (on ? { markdown: { chunk: true } } : {})
  }
]

const DEFAULT_VALUES = defaultToggleValues(MARKDOWN_TOGGLES)

export const markdownParams = (values = DEFAULT_VALUES) =>
  toggleParams({ markdown: true, meta: false }, MARKDOWN_TOGGLES, values)

export const markdownQuery = (url, values) =>
  `${paramsQuery(markdownParams(values))}&url=${encodeURIComponent(url)}`

const chunkHeader = ({ tokens }, index, total) =>
  `<!-- chunk ${index + 1} of ${total} · ${tokens} tokens -->`

export const markdownText = markdown => {
  if (typeof markdown === 'string') return markdown
  if (Array.isArray(markdown)) {
    return markdown
      .map(
        (chunk, index) =>
          `${chunkHeader(chunk, index, markdown.length)}\n\n${chunk.text}`
      )
      .join('\n\n')
  }
  return JSON.stringify(markdown)
}
