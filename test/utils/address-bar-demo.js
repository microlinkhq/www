import React, { StrictMode, act } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { stubApiRequests } from './api-requests'
import { mountInFakeDom } from './fake-dom'
import { renderMarkup } from './render-markup'
import { browserTab, openedRequest } from './browser-tabs'
import { lastQuery, optionCheckbox, setOption } from './option-toggles'

const LABEL = 'Saved example'
const LONGEST_OLD_DELAY_MS = 120000
const BLUR_MS = 200
const OTHER_URL = 'https://example.com/a?b=1&c=2'

export const describeAddressBarDemo = ({
  name,
  render,
  savedUrl,
  savedAsset,
  result,
  scaledUrls,
  abortsOnUnmount,
  assetErrors,
  optionToggles = [],
  promptTask
}) =>
  describe(name, () => {
    let requests
    let page

    const mount = async (element = render()) => {
      page = await mountInFakeDom(element, {
        window: { matchMedia: () => ({ matches: false }) }
      })
    }

    const input = () => page.byLabel('Browser address bar')
    const showsSavedAsset = () =>
      page.all(node => Object.values(node.attributes).includes(savedAsset))
        .length > 0

    beforeEach(async () => {
      vi.useFakeTimers()
      requests = stubApiRequests()
      await mount()
    })

    afterEach(async () => {
      await page.unmount()
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })

    test('never calls the API, however long the page stays open', async () => {
      await page.wait(LONGEST_OLD_DELAY_MS)
      expect(requests).toEqual([])
      expect(showsSavedAsset()).toBe(true)
      expect(page.text()).toContain(LABEL)
      expect(`https://${input().value}`).toBe(savedUrl)
    })

    test('never calls the API when React mounts it twice', async () => {
      await page.unmount()
      await mount(<StrictMode>{render()}</StrictMode>)
      await page.wait(LONGEST_OLD_DELAY_MS)
      expect(requests).toEqual([])
    })

    test('serves the saved result and its label in the first HTML', () => {
      const html = renderMarkup(render())
      expect(html).toContain(LABEL)
      expect(html).toContain(savedAsset)
      expect(html).not.toContain('role="status"')
    })

    test('Enter on a new URL sends exactly one request for it', async () => {
      await page.focus(input())
      await page.type(input(), OTHER_URL.replace('https://', ''))
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      expect(requests.map(({ url }) => url)).toEqual([OTHER_URL])
      expect(page.text()).toContain(LABEL)
    })

    test('a successful request replaces the saved result', async () => {
      await page.focus(input())
      await page.type(input(), OTHER_URL.replace('https://', ''))
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      await act(async () => requests[0].succeed(result))
      await page.wait(BLUR_MS)
      expect(page.text()).not.toContain(LABEL)
      expect(showsSavedAsset()).toBe(false)
    })

    const asset = src =>
      page.all(
        node =>
          node.attributes.src === src || node.attributes['data-pdf-src'] === src
      )[0]
    const overlay = () => page.all(node => node.attributes.role === 'status')
    const requestOtherUrl = async () => {
      await page.focus(input())
      await page.type(input(), OTHER_URL.replace('https://', ''))
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
    }

    test('a saved asset that finishes during a request keeps the overlay', async () => {
      const resultSrc = Object.values(result)[0].url
      await requestOtherUrl()
      expect(overlay().length).toBeGreaterThan(0)
      await act(async () => page.props(asset(savedAsset)).onLoad())
      expect(overlay().length).toBeGreaterThan(0)
      await act(async () => requests[0].succeed(result))
      await act(async () => page.props(asset(resultSrc)).onLoad())
      expect(overlay()).toEqual([])
    })

    if (assetErrors) {
      test('a saved asset that fails during a request keeps the overlay', async () => {
        const resultSrc = Object.values(result)[0].url
        await requestOtherUrl()
        expect(overlay().length).toBeGreaterThan(0)
        await act(async () => page.props(asset(savedAsset)).onError())
        expect(overlay().length).toBeGreaterThan(0)
        await act(async () => requests[0].succeed(result))
        await act(async () => page.props(asset(resultSrc)).onError())
        expect(overlay()).toEqual([])
      })
    }

    test('a result that reuses the saved asset drops the label', async () => {
      await page.focus(input())
      await page.type(input(), OTHER_URL.replace('https://', ''))
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      const assetKey = Object.keys(result)[0]
      await act(async () =>
        requests[0].succeed({ [assetKey]: { url: savedAsset } })
      )
      await page.wait(BLUR_MS)
      expect(page.text()).not.toContain(LABEL)
    })

    if (scaledUrls) {
      test('adds scale only for the pinned pages', async () => {
        for (const url of [...scaledUrls, savedUrl, OTHER_URL]) {
          await page.focus(input())
          await page.type(input(), url.replace('https://', ''))
          await page.press(input(), 'Enter')
          await page.wait(BLUR_MS)
          const last = requests.at(-1)
          expect(last.url).toBe(url)
          expect(last.scale).toBe(scaledUrls.includes(url) ? '1.2' : null)
        }
      })
    }

    for (const {
      name: option,
      query: [key, value]
    } of optionToggles) {
      test(`the ${option} option asks again for the shown URL`, async () => {
        const startsChecked = page.props(optionCheckbox(page, option)).checked
        await setOption(page, option, !startsChecked)
        expect(requests.map(({ url }) => url)).toEqual([savedUrl])
        expect(lastQuery()[key]).toBe(value)
        expect(page.props(optionCheckbox(page, option)).checked).toBe(
          !startsChecked
        )
      })

      test(`the ${option} option sticks to the next URL and the globe`, async () => {
        const startsChecked = page.props(optionCheckbox(page, option)).checked
        await setOption(page, option, !startsChecked)
        await page.focus(input())
        await page.type(input(), OTHER_URL.replace('https://', ''))
        await page.press(input(), 'Enter')
        await page.wait(BLUR_MS)
        expect(requests[0].signal.aborted).toBe(true)
        expect(lastQuery()).toMatchObject({ [key]: value, url: OTHER_URL })
        const [query] = globalThis.__fetchApi.mock.calls.at(-1)
        expect(await openedRequest(page)).toBe(
          `https://api.microlink.io?${query}`
        )
      })

      test(`${option} set while a blurred draft waits reaches that draft`, async () => {
        const startsChecked = page.props(optionCheckbox(page, option)).checked
        await page.focus(input())
        await page.type(input(), OTHER_URL.replace('https://', ''))
        await page.blur(input())
        await setOption(page, option, !startsChecked)
        await page.wait(BLUR_MS)
        expect(lastQuery()).toMatchObject({ [key]: value, url: OTHER_URL })
      })

      test(`setting ${option} back leaves it out of the request`, async () => {
        const startsChecked = page.props(optionCheckbox(page, option)).checked
        await setOption(page, option, !startsChecked)
        await setOption(page, option, startsChecked)
        expect(lastQuery()[key]).toBeUndefined()
      })
    }

    if (abortsOnUnmount) {
      test('unmounting during a request aborts it', async () => {
        await page.focus(input())
        await page.type(input(), OTHER_URL.replace('https://', ''))
        await page.press(input(), 'Enter')
        await page.wait(BLUR_MS)
        expect(requests).toHaveLength(1)
        await page.unmount()
        expect(requests[0].signal.aborted).toBe(true)
      })
    }

    test('the Prompt tab names this product and the URL on screen', async () => {
      await page.click(browserTab(page, 'Prompt'))
      const html = page
        .all(node => node.nodeName === 'CODE')
        .map(node => page.props(node).dangerouslySetInnerHTML?.__html || '')
        .join('\n')
      expect(page.byLabel('Copy prompt')).toBeDefined()
      expect(html).toContain(`${promptTask} ${savedUrl}`)
      expect(html).not.toContain('undefined')
    })

    test('the Headers tab lists the response headers and copies them', async () => {
      await page.click(browserTab(page, 'Headers'))
      await act(async () => requests[0].succeed(result))
      expect(page.text()).toContain('x-cache-status')
      expect(page.text()).toContain('MISS')
      expect(page.byLabel('Copy headers')).toBeDefined()
    })

    test('the next URL does not show the response details of the last one', async () => {
      await requestOtherUrl()
      await act(async () => requests[0].succeed(result))
      await page.focus(input())
      await page.type(input(), 'example.org')
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      await page.click(browserTab(page, 'Headers'))
      expect(requests).toHaveLength(2)
      expect(page.text()).not.toContain('example.com/a')
    })

    test.each([
      ['answers', (request, data) => request.succeed(data)],
      ['answers with an error', request => request.fail()]
    ])('a replaced request changes nothing if it %s', async (_, finish) => {
      const resultSrc = Object.values(result)[0].url
      await requestOtherUrl()
      await page.focus(input())
      await page.type(input(), 'example.org')
      await page.press(input(), 'Enter')
      await page.wait(BLUR_MS)
      expect(requests[0].signal.aborted).toBe(true)
      await act(async () => finish(requests[0], result))
      expect(asset(resultSrc)).toBeUndefined()
      expect(page.all(node => node.attributes.role === 'dialog')).toEqual([])
    })

    test('focusing and leaving the field sends nothing', async () => {
      await page.focus(input())
      await page.blur(input())
      await page.wait(BLUR_MS)
      expect(requests).toEqual([])
      expect(page.text()).toContain(LABEL)
    })
  })
