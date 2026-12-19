import { PRODUCTS } from 'components/pages/home/catalog'
import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import { parseServerTiming } from 'helpers/server-timing'
import { headerRows } from 'helpers/response-headers'
import microlink from 'helpers/microlink'

import initialSnapshot from '../../../../../static/data/hero-demo/markdown.json'

import { CYCLE, derive } from './constants'
import { cacheSnapshotResult } from './request-gate'

const { REQUEST_OPTS, INITIAL_VERTICAL, heroDemoPath } = heroDemoRequests

const SHARE_QUERY_KEY = 'q'
const SHARE_PRODUCT_KEY = 'product'

const readSharedState = () => {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const q = params.get(SHARE_QUERY_KEY)
  if (!q || !q.trim()) return null
  const product = params.get(SHARE_PRODUCT_KEY)
  const key = product === 'logo' ? 'brand' : product
  return { q, product: key && PRODUCTS[key] ? key : null }
}

const writeSharedState = (text, vertical) => {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  params.set(SHARE_QUERY_KEY, text)
  if (vertical) params.set(SHARE_PRODUCT_KEY, vertical)
  else params.delete(SHARE_PRODUCT_KEY)
  const { pathname, hash } = window.location
  window.history.replaceState(
    window.history.state,
    '',
    `${pathname}?${params.toString()}${hash}`
  )
}

const loadingReq = snapshot => ({
  status: 'loading',
  D: snapshot,
  apiUrl: microlink.apiUrl(
    snapshot.fullUrl,
    REQUEST_OPTS[snapshot.vertical] || {}
  )
})

const demoSnapshots = new Map()

const fetchDemoSnapshot = key => {
  let promise = demoSnapshots.get(key)
  if (!promise) {
    promise = window
      .fetch(heroDemoPath(key))
      .then(res => (res.ok ? res.json() : null))
      .catch(() => null)
      .then(snapshot => cacheSnapshotResult(demoSnapshots, key, snapshot))
    demoSnapshots.set(key, promise)
  }
  return promise
}

const snapshotReq = (snapshot, cached, elapsedMs) => ({
  status: 'success',
  D: snapshot,
  apiUrl: cached.apiUrl,
  body: cached.body,
  headerRows: headerRows(cached.headers),
  ...parseServerTiming(cached.headers['server-timing']),
  elapsedMs
})

demoSnapshots.set(INITIAL_VERTICAL, Promise.resolve(initialSnapshot))

const INITIAL_SNAPSHOT = derive(CYCLE[0])

const INITIAL_REQ =
  INITIAL_SNAPSHOT.vertical === INITIAL_VERTICAL &&
  initialSnapshot.apiUrl === loadingReq(INITIAL_SNAPSHOT).apiUrl
    ? snapshotReq(INITIAL_SNAPSHOT, initialSnapshot)
    : loadingReq(INITIAL_SNAPSHOT)

export {
  readSharedState,
  writeSharedState,
  loadingReq,
  fetchDemoSnapshot,
  snapshotReq,
  INITIAL_SNAPSHOT,
  INITIAL_REQ
}
