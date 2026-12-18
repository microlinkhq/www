import { describe, expect, test } from 'vitest'

import {
  DEFAULT_VALUES,
  htmlParams,
  htmlQuery
} from '../../../../../../src/components/pages/html/hero/html-options'

const URL = 'https://example.com/a?b=1'
const ENCODED = `url=${encodeURIComponent(URL)}`
const BASE = `${ENCODED}&data.html.attr=html&meta=false`

describe('htmlQuery', () => {
  test('defaults to the rendered document, without metadata', () => {
    expect(htmlQuery(URL, DEFAULT_VALUES)).toBe(`${BASE}&prerender`)
    expect(htmlQuery(URL)).toBe(htmlQuery(URL, DEFAULT_VALUES))
  })

  test('turning JavaScript off asks for the server HTML', () => {
    expect(htmlQuery(URL, { ...DEFAULT_VALUES, javascript: false })).toBe(
      `${BASE}&prerender=false`
    )
  })

  test('only <main> scopes the field to the main element', () => {
    expect(htmlQuery(URL, { ...DEFAULT_VALUES, main: true })).toBe(
      `${ENCODED}&data.html.attr=html&data.html.selector=main&meta=false&prerender`
    )
  })

  test('network idle waits for networkidle0', () => {
    expect(htmlQuery(URL, { ...DEFAULT_VALUES, idle: true })).toBe(
      `${BASE}&prerender&waitUntil=networkidle0`
    )
  })

  test('network idle is dropped when no browser runs', () => {
    expect(
      htmlQuery(URL, { ...DEFAULT_VALUES, javascript: false, idle: true })
    ).toBe(`${BASE}&prerender=false`)
  })
})

describe('htmlParams', () => {
  test('feeds the snippets the same options as the request', () => {
    expect(htmlParams()).toEqual({
      data: { html: { attr: 'html' } },
      meta: false,
      prerender: true
    })
    expect(htmlParams({ javascript: true, main: true, idle: true })).toEqual({
      data: { html: { attr: 'html', selector: 'main' } },
      meta: false,
      prerender: true,
      waitUntil: 'networkidle0'
    })
  })
})
