import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

export const FORMATS = [
  { value: 'markdown', label: 'Markdown' },
  { value: 'html', label: 'HTML' },
  { value: 'text', label: 'Text' },
  { value: 'pdf', label: 'PDF' }
]

export const DEFAULT_FORMAT = FORMATS[0].value

export const SAMPLES = [
  { url: 'https://arxiv.org/pdf/1706.03762', format: 'markdown' },
  { url: 'https://cdn.microlink.io/file-examples/sample.docx', format: 'html' },
  { url: 'https://cdn.microlink.io/file-examples/sample.pptx', format: 'text' },
  { url: 'https://cdn.microlink.io/file-examples/sample.xlsx', format: 'pdf' }
]

const FORMAT_PARAMS = {
  markdown: { markdown: true, meta: false },
  html: { data: { html: { attr: 'html' } }, meta: false },
  text: { data: { text: { attr: 'text' } }, meta: false },
  pdf: { pdf: true, meta: false }
}

const onlyFor =
  format =>
    ({ format: current }) =>
      current !== format

const markdownDropWhenOff = name => on =>
  on ? {} : { markdown: { [name]: false } }

export const CONVERSION_TOGGLES = [
  {
    name: 'images',
    label: 'Images',
    defaultValue: true,
    params: markdownDropWhenOff('images'),
    disabledWhen: onlyFor('markdown')
  },
  {
    name: 'links',
    label: 'Link URLs',
    defaultValue: true,
    params: markdownDropWhenOff('links'),
    disabledWhen: onlyFor('markdown')
  },
  {
    name: 'landscape',
    label: 'Landscape',
    defaultValue: false,
    params: on => (on ? { pdf: { landscape: true } } : {}),
    disabledWhen: onlyFor('pdf')
  }
]

export const DEFAULT_VALUES = defaultToggleValues(CONVERSION_TOGGLES)

export const conversionParams = (
  format = DEFAULT_FORMAT,
  values = DEFAULT_VALUES
) =>
  toggleParams(FORMAT_PARAMS[format], CONVERSION_TOGGLES, {
    ...values,
    format
  })

export const conversionQuery = (url, format, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(
    conversionParams(format, values)
  )}`

export const sampleOf = url => SAMPLES.find(sample => sample.url === url)

export const sampleFor = format =>
  SAMPLES.find(sample => sample.format === format)

export const formatFor = (url, fallback) => sampleOf(url)?.format ?? fallback

const hasDefaultParams = (format, values) =>
  paramsQuery(conversionParams(format, values)) ===
  paramsQuery(conversionParams(format))

export const isSavedRequest = (url, format, values) =>
  sampleOf(url)?.format === format && hasDefaultParams(format, values)

export const urlForFormat = (url, format) =>
  sampleOf(url) ? sampleFor(format).url : url
