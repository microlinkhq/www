import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import {
  DEMO_OPTIONS,
  DEMO_URL_SCROLLABLE,
  EMBED_SOURCES,
  EMBED_SOURCE_PANEL_ID,
  InteractiveExample,
  demoById,
  embedSourceTabId,
  pickEmbedSource
} from '../../../../../src/components/pages/embed/InteractiveExample'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

vi.mock('helpers/copy-text', () => ({
  copyText: (...args) => globalThis.__copyText(...args)
}))
vi.mock('components/patterns/Microlink/Microlink', () => ({
  default: () => null
}))

const buttonsWith = (html, role) =>
  [
    ...html.matchAll(new RegExp(`<button\\b[^>]*role="${role}"[^>]*>`, 'g'))
  ].map(([tag]) => tag)

describe('embed InteractiveExample', () => {
  const html = renderMarkup(<InteractiveExample />)

  test('the source options are iframe, sdk, and custom', () => {
    expect(EMBED_SOURCES.map(source => source.value)).toEqual([
      'iframe',
      'sdk',
      'custom'
    ])
  })

  test('the source is a tablist driving one panel', () => {
    expect(html).toContain('aria-label="Embed source"')
    const tabs = buttonsWith(html, 'tab')
    expect(tabs).toHaveLength(EMBED_SOURCES.length)
    EMBED_SOURCES.forEach(({ value }, index) => {
      expect(tabs[index]).toContain(`id="${embedSourceTabId(value)}"`)
      expect(tabs[index]).toContain(`aria-controls="${EMBED_SOURCE_PANEL_ID}"`)
    })
    expect(html).toMatch(
      new RegExp(
        `role="tabpanel"[^>]*id="${EMBED_SOURCE_PANEL_ID}"[^>]*aria-labelledby="${embedSourceTabId(
          'iframe'
        )}"`
      )
    )
  })

  test.each([
    ['iframe', { iframe: 'a', sdk: 'b', custom: 'c' }, 'a'],
    ['sdk', { iframe: 'a', sdk: 'b', custom: 'c' }, 'b'],
    ['custom', { iframe: 'a', sdk: 'b', custom: 'c' }, 'c'],
    ['other', { iframe: 'a', sdk: 'b', custom: 'c' }, undefined]
  ])(
    'pickEmbedSource(%s) returns that source choice',
    (source, choices, expected) => {
      expect(pickEmbedSource(source, choices)).toBe(expected)
    }
  )

  test('the example URL options match every hero demo', () => {
    expect(DEMO_OPTIONS.map(option => option.value)).toEqual([
      'ted',
      'soundcloud',
      'producthunt',
      'spotify',
      'vimeo',
      'youtube'
    ])
    DEMO_OPTIONS.forEach(option => {
      expect(demoById(option.value).id).toBe(option.value)
    })
    expect(DEMO_URL_SCROLLABLE).toBe(true)
  })

  test('the example URL is one radio group with the first demo checked', () => {
    expect(html).toMatch(
      /<div[^>]*>\s*<div[^>]*>\s*<div[^>]*role="radiogroup"[^>]*aria-label="Pick an example URL"/
    )
    expect(html).toMatch(
      /role="radiogroup"[^>]*aria-label="Pick an example URL"/
    )
    const radios = buttonsWith(html, 'radio')
    expect(radios).toHaveLength(DEMO_OPTIONS.length)
    expect(radios.map(tag => tag.includes('aria-checked="true"'))).toEqual(
      DEMO_OPTIONS.map((_, index) => index === 0)
    )
  })

  test('every demo keeps its brand icon', () => {
    expect(
      html.match(/<svg aria-hidden="true" viewBox="0 0 24 24" width="14px"/g)
    ).toHaveLength(DEMO_OPTIONS.length)
  })
})

let page

const copy = () =>
  act(async () =>
    page.props(page.byLabel('Copy to clipboard')).onClick({ target: null })
  )

const mount = () =>
  mountInFakeDom(<InteractiveExample />, {
    window: { matchMedia: () => ({ matches: false }) }
  })

describe('InteractiveExample copy', () => {
  beforeEach(() => vi.useFakeTimers())

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('copies the iframe API URL and confirms it', async () => {
    const copyText = vi.fn(async () => true)
    vi.stubGlobal('__copyText', copyText)
    page = await mount()
    await copy()
    expect(copyText.mock.calls[0][0]).toMatch(
      /^https:\/\/api\.microlink\.io\?iframe&url=/
    )
    expect(page.byLabel('Copied!')).toBeDefined()
  })

  test('a copy that fails does not claim it copied', async () => {
    vi.stubGlobal('__copyText', async () => false)
    page = await mount()
    await copy()
    expect(page.byLabel('Copied!')).toBeUndefined()
  })
})
