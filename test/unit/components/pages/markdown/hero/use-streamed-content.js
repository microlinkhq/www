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
    const [output, setOutput] = useState({ markdown: '' })
    const streamed = useStreamedContent(output.markdown)
    view = {
      shown: streamed.displayedContent,
      submit: useFetchMarkdown({
        ...streamed,
        abortRef: useRef(null),
        setIsLoading: noop,
        setError: noop,
        setOutput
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

describe('replacing text that was there from the start', () => {
  const FIRST_TEXT = 'example '.repeat(150)
  const NEW_TEXT = 'another '.repeat(150)
  let root
  let renders
  let setText

  const Probe = () => {
    const [text, set] = useState(FIRST_TEXT)
    setText = set
    renders.push({ text, shown: useStreamedContent(text).displayedContent })
    return null
  }

  const replace = text => act(async () => setText(text))
  const firstShown = text => renders.find(item => item.text === text).shown

  beforeEach(async () => {
    vi.useFakeTimers()
    renders = []
    root = createHeadlessRoot()
    await act(async () => root.render(createElement(Probe)))
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('shows the first text at once and never streams it', () => {
    expect(renders.map(({ shown }) => shown)).toEqual([FIRST_TEXT])
    expect(vi.getTimerCount()).toBe(0)
  })

  test('never shows part of a text before it streams', async () => {
    await replace(MARKDOWN)
    expect(firstShown(MARKDOWN)).toBe('')
    await act(async () => vi.advanceTimersByTimeAsync(PARTIAL_STREAM_MS))
    await replace(NEW_TEXT)
    expect(firstShown(NEW_TEXT)).toBe('')
  })

  test.each([
    ['cleared', ''],
    ['replaced by the first text', FIRST_TEXT]
  ])('streams a text again after it was %s', async (_, between) => {
    await replace(MARKDOWN)
    await act(async () => vi.advanceTimersByTimeAsync(FULL_STREAM_MS))
    await replace(between)
    renders = []
    await replace(MARKDOWN)
    expect(firstShown(MARKDOWN)).toBe('')
  })
})
