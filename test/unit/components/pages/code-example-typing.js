import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { mountInFakeDom } from '../../../utils/fake-dom'

vi.mock(
  'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive',
  () => ({
    default: ({ height, mqlCode }) => (
      <pre data-height={height} data-mql={JSON.stringify(mqlCode)} />
    )
  })
)

const TYPE_MS = 90
const DELETE_MS = 60
const HOLD_MS = 2000
const BETWEEN_MS = 250

const PAGES = [
  ['screenshot', '320', 'https://www.netflix.com/title/80057281'],
  ['markdown', '140', 'https://docs.stripe.com/api'],
  ['metadata', '100', 'https://stripe.com'],
  ['pdf', '175', 'https://basecamp.com/shapeup/0.3-chapter-01']
]

describe('code example', () => {
  let page

  beforeEach(() => vi.useFakeTimers())

  afterEach(async () => {
    await page.unmount()
    expect(vi.getTimerCount()).toBe(0)
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const mount = async name => {
    const { CodeExample } = await import(
      `../../../../src/components/pages/${name}/code-example.js`
    )
    page = await mountInFakeDom(<CodeExample currentUrl='' />)
  }
  const typed = () =>
    page
      .all(node => node.attributes['aria-hidden'] === 'true')
      .map(node => node.textContent)
      .find(text => text.endsWith('|'))
  const steps = async (count, ms) => {
    for (let step = 0; step < count; step++) await page.wait(ms)
  }

  test.each(PAGES)(
    '/%s types a language, deletes it and types the next',
    async name => {
      await mount(name)
      expect(typed()).toBe('|')
      await steps('JavaScript'.length, TYPE_MS)
      expect(typed()).toBe('JavaScript|')
      await page.wait(HOLD_MS - 1)
      expect(typed()).toBe('JavaScript|')
      await page.wait(1)
      await page.wait(DELETE_MS - 1)
      expect(typed()).toBe('JavaScript|')
      await page.wait(1)
      expect(typed()).toBe('JavaScrip|')
      await steps('JavaScrip'.length, DELETE_MS)
      expect(typed()).toBe('|')
      await page.wait(BETWEEN_MS)
      await steps('Python'.length, TYPE_MS)
      expect(typed()).toBe('Python|')
    }
  )

  test.each(PAGES)('/%s shows its own query', async (name, height, url) => {
    await mount(name)
    const [editor] = page.all(node => node.nodeName === 'PRE')
    expect(editor.attributes['data-height']).toBe(height)
    expect(JSON.parse(editor.attributes['data-mql']).url).toBe(url)
  })
})
