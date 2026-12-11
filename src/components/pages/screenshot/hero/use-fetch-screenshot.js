import { useCallback } from 'react'
import { responseHeaders } from 'helpers/response-headers'
import { mqlCode } from 'helpers/mql-code'
import { normalizeApiError } from 'helpers/api-error'
import { fetchApi } from 'helpers/api-fetch'
import { trackEvent } from 'helpers/gtag'
import { screenshotParams, screenshotQuery } from './screenshot-options'

export const screenshotSnippets = (url, options) =>
  mqlCode(url, screenshotParams(options))

export const useFetchScreenshot = ({
  onRequestTiming,
  abortRef,
  setIsLoading,
  setError,
  setNerdStats,
  setNerdResponse,
  setScreenshotSrc,
  awaitingSrcRef,
  setImgKey,
  setImgVisible,
  options
}) =>
  useCallback(
    async (url, { track, options: requestOptions = options } = {}) => {
      if (track) trackEvent('demo submit', { product: 'screenshot' })
      if (abortRef.current) abortRef.current.abort()
      const controller = new window.AbortController()
      abortRef.current = controller

      awaitingSrcRef.current = null
      setIsLoading(true)
      setError(null)
      setNerdStats(null)
      setNerdResponse(null)

      const t0 = Date.now()

      let waitForImageLoad = false
      try {
        const { res, json } = await fetchApi(
          screenshotQuery(url, requestOptions),
          { signal: controller.signal }
        )
        if (controller.signal.aborted) return
        const elapsedMs = Date.now() - t0

        if (!res.ok) {
          setError(normalizeApiError(json, res))
          return
        }

        onRequestTiming?.(elapsedMs, url)

        const stats = responseHeaders(res.headers)
        setNerdStats(stats)
        setNerdResponse(JSON.stringify(json.data, null, 2))

        const src = json?.data?.screenshot?.url
        if (src) {
          awaitingSrcRef.current = src
          setScreenshotSrc(src)
          setImgKey(k => k + 1)
          setImgVisible(false)
          waitForImageLoad = true
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setError(normalizeApiError.fromNetwork(err))
        }
      } finally {
        if (!waitForImageLoad && !controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    },
    [
      onRequestTiming,
      abortRef,
      setIsLoading,
      setError,
      setNerdStats,
      setNerdResponse,
      setScreenshotSrc,
      awaitingSrcRef,
      setImgKey,
      setImgVisible,
      options
    ]
  )
