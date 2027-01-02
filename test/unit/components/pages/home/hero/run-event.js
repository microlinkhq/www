import { beforeEach, describe, expect, test, vi } from 'vitest'

import { derive } from '../../../../../../src/components/pages/home/hero/constants'
import {
  isVisitorRunResult,
  runEvent,
  runOutcome,
  trackRun,
  withoutPersonalData
} from '../../../../../../src/components/pages/home/hero/run-event'

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }))

vi.mock('helpers/gtag', () => ({ trackEvent }))

const VIDEO_FILE = { url: 'https://cdn.example.com/clip.mp4' }

const success = (prompt, data) => ({
  status: 'success',
  D: { ...derive(prompt), source: 'input' },
  body: { status: 'success', data },
  elapsedMs: 1200
})

beforeEach(() => trackEvent.mockClear())

describe('the outcome of a run', () => {
  test('a response that holds what was asked for is a success', () => {
    expect(
      runOutcome(success('extract video of example.com', { video: VIDEO_FILE }))
    ).toBe('success')
  })

  test('a response without what was asked for is empty', () => {
    expect(
      runOutcome(success('extract video of example.com', { video: null }))
    ).toBe('empty')
    expect(runOutcome(success('get markdown of example.com', {}))).toBe('empty')
  })

  test('a failed run keeps its status', () => {
    const D = derive('take screenshot of example.com')
    expect(runOutcome({ status: 'error', D })).toBe('error')
    expect(runOutcome({ status: 'rate-limited', D })).toBe('rate-limited')
  })
})

describe('the event of a run', () => {
  test('a typed prompt with no URL reports the page that was assumed', () => {
    expect(
      runEvent(success('Video de fxreplay', { video: VIDEO_FILE }))
    ).toStrictEqual({
      product: 'video',
      source: 'input',
      outcome: 'success',
      action_matched: true,
      ran_example: true,
      host: 'youtube.com',
      prompt: 'Video de fxreplay',
      duration_ms: 1200
    })
  })

  test('a page with no video reports an empty result for the typed page', () => {
    expect(
      runEvent(
        success('extract video of v0-kikofxcharts.vercel.app', { video: null })
      )
    ).toMatchObject({
      product: 'video',
      outcome: 'empty',
      ran_example: false,
      host: 'v0-kikofxcharts.vercel.app'
    })
  })

  test('words that name no product are reported as not matched', () => {
    expect(
      runEvent(success('hello there', { screenshot: { url: '/s.png' } }))
    ).toMatchObject({ product: 'screenshot', action_matched: false })
  })

  test('an error reports its code and leaves out a duration it never measured', () => {
    const event = runEvent({
      status: 'error',
      D: { ...derive('take screenshot of example.com'), source: 'menu' },
      errorCode: 'ETIMEOUT'
    })
    expect(event).toMatchObject({
      outcome: 'error',
      code: 'ETIMEOUT',
      source: 'menu'
    })
    expect(event).not.toHaveProperty('duration_ms')
  })

  test('a long prompt is cut to the length Google Analytics keeps', () => {
    const prompt = `take screenshot of example.com/${'a'.repeat(200)}`
    expect(runEvent(success(prompt, {})).prompt).toBe(prompt.slice(0, 100))
  })

  test('a search for another query reports that the saved one ran', () => {
    expect(
      runEvent(success('search the web for fxreplay', { results: [] }))
    ).toMatchObject({ product: 'search', ran_example: true })
  })

  test.each([
    [
      'email me at john@doe.com a screenshot of example.com',
      'email me at <email> a screenshot of example.com'
    ],
    [
      'screenshot of site.com/reset?token=SECRET123&email=a@b.com',
      'screenshot of site.com/reset'
    ],
    [
      'pdf of https://user:pass@site.com/doc#section-2',
      'pdf of https://<email>/doc'
    ],
    [
      'what is this? a screenshot # of example.com',
      'what is this? a screenshot # of example.com'
    ]
  ])(
    'the prompt leaves without emails, URL queries or fragments: "%s"',
    (prompt, sent) => {
      expect(withoutPersonalData(prompt)).toBe(sent)
      expect(runEvent(success(prompt, {})).prompt).toBe(sent)
    }
  )

  test('tracking sends the event under one name', () => {
    const req = success('generate PDF of example.com', {
      pdf: { url: '/p.pdf' }
    })
    trackRun(req)
    expect(trackEvent).toHaveBeenCalledTimes(1)
    expect(trackEvent).toHaveBeenCalledWith('hero run result', runEvent(req))
  })
})

describe('what counts as a result', () => {
  test('a settled request the visitor started is one', () => {
    const D = { ...derive('take screenshot of example.com'), source: 'input' }
    expect(isVisitorRunResult({ status: 'success', D })).toBe(true)
    expect(isVisitorRunResult({ status: 'error', D })).toBe(true)
  })

  test('a loading request, a state updater and a run the page started are not', () => {
    const D = derive('take screenshot of example.com')
    expect(isVisitorRunResult({ status: 'success', D })).toBe(false)
    expect(
      isVisitorRunResult({ status: 'loading', D: { ...D, source: 'input' } })
    ).toBe(false)
    expect(isVisitorRunResult(req => req)).toBe(false)
  })
})
