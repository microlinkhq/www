import { describe, expect, test } from 'vitest'

import {
  DEFAULT_FORMAT,
  DEFAULT_VALUES,
  FORMATS,
  SAMPLES,
  conversionParams,
  conversionQuery,
  formatFor,
  isSavedRequest,
  sampleFor,
  urlForFormat
} from '../../../../../../src/components/pages/file-conversion/hero/conversion-options'

const URL = 'https://example.com/report.pdf?v=1'
const ENCODED = `url=${encodeURIComponent(URL)}`
const [MARKDOWN_SAMPLE, HTML_SAMPLE, TEXT_SAMPLE, PDF_SAMPLE] = SAMPLES

describe('conversionQuery', () => {
  test('defaults to markdown without metadata', () => {
    expect(DEFAULT_FORMAT).toBe('markdown')
    expect(conversionQuery(URL, 'markdown', DEFAULT_VALUES)).toBe(
      `${ENCODED}&markdown&meta=false`
    )
    expect(conversionQuery(URL)).toBe(
      conversionQuery(URL, DEFAULT_FORMAT, DEFAULT_VALUES)
    )
  })

  test('each format sends its own field', () => {
    expect(conversionQuery(URL, 'html', DEFAULT_VALUES)).toBe(
      `${ENCODED}&data.html.attr=html&meta=false`
    )
    expect(conversionQuery(URL, 'text', DEFAULT_VALUES)).toBe(
      `${ENCODED}&data.text.attr=text&meta=false`
    )
    expect(conversionQuery(URL, 'pdf', DEFAULT_VALUES)).toBe(
      `${ENCODED}&pdf&meta=false`
    )
  })

  test('images and link URLs turned off drop them from the markdown', () => {
    expect(
      conversionQuery(URL, 'markdown', { ...DEFAULT_VALUES, images: false })
    ).toBe(`${ENCODED}&markdown.images=false&meta=false`)
    expect(
      conversionQuery(URL, 'markdown', { ...DEFAULT_VALUES, links: false })
    ).toBe(`${ENCODED}&markdown.links=false&meta=false`)
  })

  test('landscape lays the PDF out sideways', () => {
    expect(
      conversionQuery(URL, 'pdf', { ...DEFAULT_VALUES, landscape: true })
    ).toBe(`${ENCODED}&pdf.landscape=true&meta=false`)
  })

  test('a toggle for another format changes nothing', () => {
    const changed = { images: false, links: false, landscape: true }
    expect(conversionQuery(URL, 'html', changed)).toBe(
      conversionQuery(URL, 'html', DEFAULT_VALUES)
    )
    expect(conversionQuery(URL, 'text', changed)).toBe(
      conversionQuery(URL, 'text', DEFAULT_VALUES)
    )
    expect(
      conversionQuery(URL, 'markdown', { ...DEFAULT_VALUES, landscape: true })
    ).toBe(conversionQuery(URL, 'markdown', DEFAULT_VALUES))
    expect(
      conversionQuery(URL, 'pdf', { ...DEFAULT_VALUES, images: false })
    ).toBe(conversionQuery(URL, 'pdf', DEFAULT_VALUES))
  })
})

describe('conversionParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(
      conversionParams('markdown', { ...DEFAULT_VALUES, links: false })
    ).toEqual({
      markdown: { links: false },
      meta: false
    })
    expect(conversionParams('html')).toEqual({
      data: { html: { attr: 'html' } },
      meta: false
    })
    expect(
      conversionParams('pdf', { ...DEFAULT_VALUES, landscape: true })
    ).toEqual({
      pdf: { landscape: true },
      meta: false
    })
  })
})

describe('samples', () => {
  test('one sample per format, in the order of the formats', () => {
    expect(SAMPLES.map(({ format }) => format)).toEqual(
      FORMATS.map(({ value }) => value)
    )
    expect(sampleFor('pdf')).toBe(PDF_SAMPLE)
  })

  test('a sample converts to its own format, any other URL keeps the current one', () => {
    expect(formatFor(HTML_SAMPLE.url, 'markdown')).toBe('html')
    expect(formatFor(URL, 'text')).toBe('text')
  })

  test('switching format on a sample opens the sample of that format', () => {
    expect(urlForFormat(MARKDOWN_SAMPLE.url, 'text')).toBe(TEXT_SAMPLE.url)
    expect(urlForFormat(URL, 'pdf')).toBe(URL)
  })

  test('only a sample in its format with default options is saved', () => {
    expect(
      isSavedRequest(MARKDOWN_SAMPLE.url, 'markdown', DEFAULT_VALUES)
    ).toBe(true)
    expect(
      isSavedRequest(HTML_SAMPLE.url, 'html', {
        ...DEFAULT_VALUES,
        landscape: true
      })
    ).toBe(true)
    expect(
      isSavedRequest(MARKDOWN_SAMPLE.url, 'markdown', {
        ...DEFAULT_VALUES,
        images: false
      })
    ).toBe(false)
    expect(isSavedRequest(MARKDOWN_SAMPLE.url, 'html', DEFAULT_VALUES)).toBe(
      false
    )
    expect(isSavedRequest(URL, 'markdown', DEFAULT_VALUES)).toBe(false)
  })
})
