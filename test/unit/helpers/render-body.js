import { createElement } from 'react'
import { renderToPipeableStream, renderToString } from 'react-dom/server'
import { PassThrough } from 'stream'
import { text } from 'stream/consumers'
import { describe, expect, test } from 'vitest'

import { renderBody } from '../../../src/helpers/render-body'

const NUL = '\0'

const LEADING_TEXT = ['a'.repeat(600), 'b'.repeat(600), 'c'.repeat(600)]

const page = extraBytes =>
  createElement(
    'main',
    null,
    ...LEADING_TEXT,
    'd'.repeat(extraBytes),
    'it’s 10\u00a0MB · more’s to come '.repeat(16),
    'the end'
  )

const renderAsReact = element =>
  new Promise((resolve, reject) => {
    const { pipe } = renderToPipeableStream(element, {
      onAllReady: () => text(pipe(new PassThrough())).then(resolve, reject),
      onError: reject
    })
  })

const pagesAcrossReactBuffer = Array.from({ length: 40 }, (_, extra) =>
  page(extra)
)

describe('renderBody', () => {
  test('React still sends bytes it did not write, so this helper is needed', async () => {
    const pages = await Promise.all(pagesAcrossReactBuffer.map(renderAsReact))

    expect(pages.some(html => html.includes(NUL))).toBe(true)
  })

  test('keeps the text whole, with no stray bytes, across React’s buffer', async () => {
    const pages = await Promise.all(pagesAcrossReactBuffer.map(renderBody))
    const withoutTextMarkers = html => html.replaceAll('<!-- -->', '')

    expect(pages.map(withoutTextMarkers)).toEqual(
      pagesAcrossReactBuffer.map(renderToString).map(withoutTextMarkers)
    )
    expect(pages.filter(html => html.includes(NUL))).toEqual([])
  })

  test('fails when the page fails', async () => {
    const Broken = () => {
      throw new Error('broken page')
    }

    await expect(renderBody(createElement(Broken))).rejects.toThrow(
      'broken page'
    )
  })
})
