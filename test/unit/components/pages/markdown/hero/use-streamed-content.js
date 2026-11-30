import { act, createElement, useRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useFetchMarkdown } from '../../../../../../src/components/pages/markdown/hero/use-fetch-markdown'
import { useStreamedContent } from '../../../../../../src/components/pages/markdown/hero/use-streamed-content'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

const MARKDOWN = 'word '.repeat(150)
const PARTIAL_STREAM_MS = 500
const FULL_STREAM_MS = 10000

vi.mock('helpers/api-fetch', () => ({
  fetchApi: (...args) => globalThis.__fetchApi(...args)
}))

const noop = () => {}

describe('streaming Markdown while the same URL is submitted again', () => {
  let root
  let view

  const Probe = () => {
    const [markdown, setMarkdownContent] = useState('')
    const streamed = useStreamedContent(markdown)
    view = {
      shown: streamed.displayedContent,
      submit: useFetchMarkdown({
        ...streamed,
        abortRef: useRef(null),
        hasContentRef: useRef(false),
        fetchResolverRef: useRef(null),
        setIsLoading: noop,
        setError: noop,
        setNerdStats: noop,
        setNerdQuery: noop,
        setNerdResponse: noop,
        setMarkdownContent
      })
    }
    return null
  }

  const answer = (res, json) =>
    vi.stubGlobal('__fetchApi', async () => ({ res, json }))

  const submit = () => act(async () => view.submit('https://example.com'))
  const wait = ms => act(async () => vi.advanceTimersByTimeAsync(ms))

  beforeEach(async () => {
    vi.useFakeTimers()
    root = createHeadlessRoot({ window: { AbortController } })
    await act(async () => root.render(createElement(Probe)))

    answer(
      { ok: true, headers: new Headers() },
      { data: { markdown: MARKDOWN } }
    )
    await submit()
    await wait(PARTIAL_STREAM_MS)
    expect(view.shown.length).toBeGreaterThan(0)
    expect(view.shown.length).toBeLessThan(MARKDOWN.length)
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('shows all of it when the answer is the same', async () => {
    await submit()
    await wait(FULL_STREAM_MS)
    expect(view.shown).toBe(MARKDOWN)
  })

  test('shows all of it when the second request fails', async () => {
    answer({ ok: false, status: 500, headers: new Headers() }, {})
    await submit()
    await wait(FULL_STREAM_MS)
    expect(view.shown).toBe(MARKDOWN)
  })

  test('streams the new text when the answer changes', async () => {
    answer(
      { ok: true, headers: new Headers() },
      { data: { markdown: 'new text' } }
    )
    await submit()
    await wait(FULL_STREAM_MS)
    expect(view.shown).toBe('new text')
  })

  test('stops its timer on unmount', async () => {
    await act(async () => root.unmount())
    expect(vi.getTimerCount()).toBe(0)
  })
})
