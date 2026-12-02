import React, { StrictMode, act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { stubApiRequests, stubMicrolinkRequests } from './api-requests'
import { mountInFakeDom } from './fake-dom'
import { renderMarkup } from './render-markup'

const LABEL = 'Saved example'
const LONGEST_OLD_DELAY_MS = 120000
const OTHER_URL = 'https://example.com/a?b=1&c=2'
const API_HOST = /^https:\/\/(api|pro)\.microlink\.io/

export const describeUrlFormDemo = ({ name, render, pathname, saved }) =>
  describe(name, () => {
    let apiRequests
    let cardRequests
    let events
    let page

    const mount = async (element = render()) => {
      page = await mountInFakeDom(element, {
        window: {
          matchMedia: () => ({ matches: false }),
          location: { search: '', pathname },
          history: { replaceState () {} }
        }
      })
    }

    const requestedUrls = () => [
      ...apiRequests.map(({ url }) => url),
      ...cardRequests.map(({ url }) => url)
    ]
    const apiAttributes = () =>
      page
        .all(node =>
          Object.values(node.attributes).some(value => API_HOST.test(value))
        )
        .map(node => node.nodeName)
    const form = () => page.all(node => node.nodeName === 'FORM')[0]
    const isInside = (node, ancestor) =>
      node === ancestor ||
      (node.parentNode && isInside(node.parentNode, ancestor))
    const input = () =>
      page.all(node => node.nodeName === 'INPUT' && isInside(node, form()))[0]
    const cardTitles = () =>
      page
        .all(node => node.attributes['data-card-title'] !== undefined)
        .map(node => node.attributes['data-card-title'])

    beforeEach(async () => {
      vi.useFakeTimers()
      apiRequests = stubApiRequests()
      cardRequests = stubMicrolinkRequests()
      events = []
      vi.stubGlobal('__trackEvent', (...args) => {
        events.push(args)
      })
      await mount()
    })

    afterEach(async () => {
      await page.unmount()
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })

    test('never calls the API, however long the page stays open', async () => {
      await page.wait(LONGEST_OLD_DELAY_MS)
      expect(requestedUrls()).toEqual([])
      expect(apiAttributes()).toEqual([])
      expect(page.text()).toContain(LABEL)
    })

    test('never calls the API when React mounts it twice', async () => {
      await page.unmount()
      await mount(<StrictMode>{render()}</StrictMode>)
      await page.wait(LONGEST_OLD_DELAY_MS)
      expect(requestedUrls()).toEqual([])
    })

    test('serves the saved result and its label in the first HTML', () => {
      const html = renderMarkup(render())
      expect(html).toContain(LABEL)
      expect(html).toContain(saved.url)
      expect(html).not.toMatch(/(src|href)="https:\/\/(api|pro)\.microlink\.io/)
    })

    test('submitting a new URL sends exactly one request for it', async () => {
      await page.type(input(), OTHER_URL)
      await act(async () =>
        page.props(form()).onSubmit({ preventDefault () {} })
      )
      await page.wait(0)
      expect(requestedUrls()).toEqual([OTHER_URL])
      expect(events).toHaveLength(1)
    })

    test('submitting the saved URL keeps the labelled saved result', async () => {
      await page.type(input(), saved.url)
      await act(async () =>
        page.props(form()).onSubmit({ preventDefault () {} })
      )
      await page.wait(1000)
      expect(requestedUrls()).toEqual([])
      expect(events).toEqual([])
      expect(page.text()).toContain(LABEL)
    })

    test('the API query encodes a URL that contains a query string', async () => {
      const copied = []
      vi.stubGlobal('navigator', {
        clipboard: {
          writeText: text => {
            copied.push(text)
            return Promise.resolve()
          }
        }
      })
      await page.type(input(), OTHER_URL)
      await act(async () =>
        page.props(form()).onSubmit({ preventDefault () {} })
      )
      await act(async () =>
        cardRequests[0].succeed({ url: OTHER_URL, title: 'Other page' })
      )
      await page.wait(1000)
      const encoded = `url=${encodeURIComponent(OTHER_URL)}`
      expect(page.text()).toContain(encoded)
      expect(page.text()).not.toContain(`url=${OTHER_URL}`)
      await page.click(page.byLabel('Copy API URL'))
      expect(copied).toEqual([`https://api.microlink.io?${encoded}`])
    })

    test('a successful request replaces the saved result', async () => {
      await page.type(input(), OTHER_URL)
      await act(async () =>
        page.props(form()).onSubmit({ preventDefault () {} })
      )
      await act(async () =>
        cardRequests[0].succeed({ url: OTHER_URL, title: 'Other page' })
      )
      await page.wait(1000)
      expect(page.text()).not.toContain(LABEL)
      expect(cardTitles()).not.toContain(saved.title)
      expect(page.text()).not.toContain(saved.title)
    })
  })
