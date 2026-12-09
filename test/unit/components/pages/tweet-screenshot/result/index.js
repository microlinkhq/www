import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import {
  ScreenshotResult,
  displaySize,
  resultStatus
} from '../../../../../../src/components/pages/tweet-screenshot/result'

const IMAGE = 'https://iad.microlink.io/card.png'
const FOUND = {
  found: true,
  id: '20',
  theme: 'dark',
  image: IMAGE,
  name: 'NASA',
  handle: '@NASA',
  width: 1096,
  height: 446
}

describe('resultStatus', () => {
  test('announces a named post, an unnamed post, and a deleted post', () => {
    expect(resultStatus(FOUND)).toBe('Screenshot ready: post by NASA.')
    expect(resultStatus({ ...FOUND, name: null })).toBe('Screenshot ready.')
    expect(resultStatus({ ...FOUND, found: false })).toBe(
      'This post is deleted or does not exist.'
    )
  })

  test('keeps a download announcement only for the same result', () => {
    const text = 'Saved nasa-20-dark.png.'
    expect(resultStatus(FOUND, { result: FOUND, text })).toBe(text)
    expect(resultStatus(FOUND, { result: { ...FOUND }, text })).toBe(
      'Screenshot ready: post by NASA.'
    )
  })
})

describe('displaySize', () => {
  test('halves a measured card and skips a card with no pixels', () => {
    expect(displaySize(FOUND)).toEqual({ width: 548, height: 223 })
    expect(displaySize({ width: 0, height: 446 })).toEqual({})
    expect(displaySize({})).toEqual({})
  })
})

describe('ScreenshotResult', () => {
  test('shows the capture and the download for a live post', () => {
    const html = renderMarkup(
      <ScreenshotResult
        result={FOUND}
        postUrl='https://x.com/NASA/status/20'
        onStatus={() => {}}
      />
    )
    expect(html).toContain(`src="${IMAGE}"`)
    expect(html).toContain('Download PNG')
    expect(html).toContain('Screenshot of a post by NASA (@NASA) on X')
  })

  test('says the post is gone when the capture is the blank viewport', () => {
    const html = renderMarkup(
      <ScreenshotResult
        result={{ ...FOUND, found: false }}
        postUrl='https://x.com/NASA/status/20'
        onStatus={() => {}}
      />
    )
    expect(html).toContain('This post is deleted or does not exist')
    expect(html).toContain('href="https://x.com/NASA/status/20"')
    expect(html).not.toContain('Download PNG')
  })
})
