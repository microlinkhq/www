import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import { isQuotaRefusal, normalizeApiError } from 'helpers/api-error'
import { useCallback } from 'react'
import microlink from 'helpers/microlink'

import {
  LOADING_DELAY_MS,
  armLoading,
  bundledSnapshotOutcome,
  cancelInFlight,
  invalidateCyclingRequest,
  settleCancelledRequest,
  trackRequestUpdate
} from './request-gate'
import { searchDemoByUrl } from './constants'
import { fetchDemoSnapshot, loadingReq, snapshotReq } from './requests'

export {
  bundledSnapshotOutcome,
  cancelInFlight,
  invalidateCyclingRequest,
  settleCancelledRequest,
  trackRequestUpdate
}

const { REQUEST_OPTS, snapshotKeyFor } = heroDemoRequests

const inlineSearchReq = snapshot => {
  const { example, opts } = searchDemoByUrl(snapshot.fullUrl)
  return {
    status: 'success',
    D: snapshot,
    apiUrl: `https://pro.microlink.io/?url=${encodeURIComponent(
      snapshot.fullUrl
    )}`,
    body: {
      status: 'success',
      data: {
        query: example.query,
        results: example.payload,
        ...(opts && { type: opts.type })
      },
      statusCode: 200
    },
    headerRows: [],
    bars: [],
    totalMs: null,
    elapsedMs: 0
  }
}

export const useRunRequest = ({ reqId, setReq }) =>
  useCallback(
    async snapshot => {
      if (snapshot.vertical === 'search') {
        const id = ++reqId.current
        const key = snapshotKeyFor('search', snapshot.fullUrl)
        const loading = loadingReq(snapshot)
        const loadingTimer = armLoading(
          id,
          () => reqId.current,
          setReq,
          loading,
          run => window.setTimeout(run, LOADING_DELAY_MS)
        )
        const saved = key ? await fetchDemoSnapshot(key) : null
        window.clearTimeout(loadingTimer)
        if (id !== reqId.current) return
        setReq(saved ? snapshotReq(snapshot, saved) : inlineSearchReq(snapshot))
        return
      }

      const opts = REQUEST_OPTS[snapshot.vertical] || {}
      const loading = loadingReq(snapshot)
      const { apiUrl } = loading
      const id = ++reqId.current
      const snapshotKey = snapshotKeyFor(snapshot.vertical, snapshot.fullUrl)

      if (snapshotKey) {
        const cachedT0 = window.performance.now()
        const loadingTimer = armLoading(
          id,
          () => reqId.current,
          setReq,
          loading,
          run => window.setTimeout(run, LOADING_DELAY_MS)
        )
        const cached = await fetchDemoSnapshot(snapshotKey)
        window.clearTimeout(loadingTimer)
        const outcome = bundledSnapshotOutcome({
          id,
          currentId: reqId.current,
          cached,
          apiUrl
        })
        if (outcome === 'stale') return
        if (outcome === 'hit') {
          setReq(
            snapshotReq(
              snapshot,
              cached,
              Math.round(window.performance.now() - cachedT0) || undefined
            )
          )
          return
        }
        if (outcome === 'miss') {
          setReq({ status: 'error', D: snapshot, apiUrl })
          return
        }
      }

      setReq(loading)
      const t0 = window.performance.now()
      try {
        const { response, ...body } = await microlink.request(
          snapshot.fullUrl,
          opts
        )
        if (id !== reqId.current) return
        const headers = response
          ? Object.fromEntries(response.headers.entries())
          : null
        setReq(
          snapshotReq(
            snapshot,
            { apiUrl, body, headers: headers || {} },
            Math.round(window.performance.now() - t0)
          )
        )
      } catch (err) {
        if (id !== reqId.current) return
        if (isQuotaRefusal(err)) {
          setReq({ status: 'rate-limited', D: snapshot, apiUrl })
          return
        }
        const { code, message } = normalizeApiError.fromMql(
          err,
          'The request could not be completed.'
        )
        setReq({
          status: 'error',
          D: snapshot,
          apiUrl,
          error: message,
          errorCode: code,
          elapsedMs: Math.round(window.performance.now() - t0)
        })
      }
    },
    [reqId, setReq]
  )
