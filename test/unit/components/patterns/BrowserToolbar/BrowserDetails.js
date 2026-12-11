import React, { act, useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { BrowserDetails } from '../../../../../src/components/patterns/BrowserToolbar/BrowserDetails'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const STATS = { 'x-cache-status': 'HIT', 'x-region': 'iad' }
const SNIPPETS = { cURL: 'curl snippet', JavaScript: 'js snippet' }

let page

const mount = async props => {
  page = await mountInFakeDom(
    <BrowserDetails tabsId='hero' activeTab='headers' {...props} />
  )
}

const codeHtml = () =>
  page.props(page.all(node => node.nodeName === 'CODE')[0])
    .dangerouslySetInnerHTML.__html

const panel = () =>
  page.all(node => node.attributes.id?.endsWith('-details'))[0]

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

describe('BrowserDetails', () => {
  test('on the browser tab the panel is hidden and empty', async () => {
    await mount({ activeTab: 'browser', stats: STATS })
    expect(panel().attributes).toHaveProperty('hidden')
    expect(page.text()).toBe('')
  })

  test('the panel is labelled by the tab that opened it', async () => {
    await mount({ stats: STATS })
    expect(panel().attributes.id).toBe('hero-details')
    expect(panel().attributes['aria-labelledby']).toBe('hero-tab-headers')
  })

  test('headers are grouped by section', async () => {
    await mount({ stats: STATS })
    expect(page.text()).toContain('Cache')
    expect(page.text()).toContain('HIT')
    expect(page.text()).toContain('Infrastructure')
    expect(page.text()).toContain('iad')
  })

  test('the Code tab shows its snippet before any response', async () => {
    await mount({ activeTab: 'code', snippets: SNIPPETS, isLoading: true })
    expect(page.text()).not.toContain('Loading the response…')
    expect(page.all(node => node.nodeName === 'CODE')).toHaveLength(1)
  })

  test('the Code tab opens on JavaScript and switches language', async () => {
    await mount({ activeTab: 'code', snippets: SNIPPETS })
    const select = page.byLabel('Code language')
    expect(page.props(select).value).toBe('JavaScript')
    expect(codeHtml()).toContain('js')
    expect(codeHtml()).not.toContain('curl')
    await act(async () =>
      page.props(select).onChange({ target: { value: 'cURL' } })
    )
    expect(codeHtml()).toContain('curl')
    expect(page.props(select).value).toBe('cURL')
    await act(async () =>
      page.props(select).onChange({ target: { value: 'JavaScript' } })
    )
  })

  test('the Code tab waits when there are no snippets', async () => {
    await mount({ activeTab: 'code', snippets: {}, isLoading: true })
    expect(page.text()).toBe('Loading the response…')
  })

  test('the Data tab shows the body even without headers', async () => {
    await mount({ activeTab: 'data', response: '{}' })
    expect(page.all(node => node.nodeName === 'CODE')).toHaveLength(1)
  })

  test('the Timing tab shows one bar per server-timing phase', async () => {
    await mount({
      activeTab: 'timing',
      stats: { 'server-timing': 'fetch;dur=30,render;dur=10' }
    })
    expect(page.text()).toContain('fetch')
    expect(page.text()).toContain('30.0ms (75%)')
    expect(page.text()).toContain('render')
  })

  test('the Timing tab waits without a server-timing header', async () => {
    await mount({ activeTab: 'timing', stats: STATS, isLoading: true })
    expect(page.text()).toBe('Loading the response…')
  })

  test('the Headers tab waits for headers', async () => {
    await mount({ activeTab: 'headers', response: '{}', isLoading: true })
    expect(page.text()).toBe('Loading the response…')
  })

  test.each([
    [true, 'Loading the response…'],
    [false, 'No response to show yet.']
  ])(
    'with no response yet and loading %s it says so',
    async (isLoading, text) => {
      await mount({ activeTab: 'code', isLoading })
      expect(page.text()).toBe(text)
    }
  )

  test('a preview that replaces its node while details are open is inert too', async () => {
    const observers = []
    class RecordingObserver {
      constructor (callback) {
        this.callback = callback
        observers.push(this)
      }

      observe () {}
      disconnect () {}
    }
    const swap = {}
    const Page = () => {
      const [version, setVersion] = useState(0)
      swap.next = () => setVersion(value => value + 1)
      return (
        <div>
          <div key={version} id={`preview-${version}`} />
          <BrowserDetails tabsId='hero' activeTab='headers' stats={STATS} />
        </div>
      )
    }
    page = await mountInFakeDom(<Page />, {
      window: { MutationObserver: RecordingObserver }
    })
    const preview = id => page.all(node => node.attributes.id === id)[0]
    expect(preview('preview-0').attributes).toHaveProperty('inert')
    await act(async () => swap.next())
    await act(async () => observers.forEach(observer => observer.callback()))
    expect(preview('preview-1').attributes).toHaveProperty('inert')
  })
})
