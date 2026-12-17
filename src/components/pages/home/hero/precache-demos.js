import heroDemoRequests from 'components/pages/home/hero-demo-requests'

import { derive } from './constants'
import { placeThumbnail } from 'components/pages/home/place-thumbnail'
import { webResultIcon } from 'components/pages/home/search-output'

const { SNAPSHOT_DEMOS, snapshotKeyFor } = heroDemoRequests

const IDLE_TIMEOUT_MS = 2000

const MEDIA_FIELDS = ['screenshot', 'image', 'logo']
const BRAND_LOGOS = ['icon', 'wordmark', 'dark']

export const cycleSnapshotKeys = cycle => [
  ...new Set(
    cycle
      .map(text => {
        const { vertical, fullUrl } = derive(text)
        return snapshotKeyFor(vertical, fullUrl)
      })
      .filter(Boolean)
  )
]

export const precacheKeys = (cycle, providers) => [
  ...new Set([
    ...cycleSnapshotKeys(cycle),
    ...providers.map(({ demo }) => demo).filter(key => SNAPSHOT_DEMOS[key])
  ])
]

export const snapshotMediaUrls = snapshot => {
  const data = snapshot?.body?.data || {}
  return [
    ...MEDIA_FIELDS.map(field => data[field]?.url),
    ...BRAND_LOGOS.map(variant => data.brand?.logo?.[variant]?.url),
    ...(data.results || []).map(
      data.type === 'maps' ? placeThumbnail : result => webResultIcon(result)
    )
  ].filter(Boolean)
}

export const precacheDemos = ({ keys, fetchSnapshot, warmImage, saveData }) =>
  Promise.all(
    keys.map(async key => {
      const snapshot = await fetchSnapshot(key)
      if (!saveData) snapshotMediaUrls(snapshot).forEach(url => warmImage(url))
    })
  )

export const whenIdle = (run, host = window) => {
  if (host.requestIdleCallback) {
    const id = host.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS })
    return () => host.cancelIdleCallback(id)
  }
  const id = host.setTimeout(run, IDLE_TIMEOUT_MS)
  return () => host.clearTimeout(id)
}
