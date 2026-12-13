import { useEffect } from 'react'

import { CYCLE, derive } from './constants'
import { fetchDemoSnapshot } from './requests'

const IDLE_TIMEOUT_MS = 2000

const MEDIA_FIELDS = ['screenshot', 'image', 'logo']

export const cycleVerticals = cycle => [
  ...new Set(
    cycle
      .map(text => derive(text).vertical)
      .filter(vertical => vertical !== 'search')
  )
]

export const snapshotMediaUrls = snapshot => {
  const data = snapshot?.body?.data || {}
  return MEDIA_FIELDS.map(field => data[field]?.url).filter(Boolean)
}

export const precacheDemos = ({
  verticals,
  fetchSnapshot,
  warmImage,
  saveData
}) =>
  Promise.all(
    verticals.map(async vertical => {
      const snapshot = await fetchSnapshot(vertical)
      if (!saveData) snapshotMediaUrls(snapshot).forEach(url => warmImage(url))
    })
  )

const warmImage = url => {
  const image = new window.Image()
  image.decoding = 'async'
  image.src = url
}

const whenIdle = run => {
  if (window.requestIdleCallback) {
    const id = window.requestIdleCallback(run, { timeout: IDLE_TIMEOUT_MS })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(run, IDLE_TIMEOUT_MS)
  return () => window.clearTimeout(id)
}

export const usePrecacheDemos = () =>
  useEffect(
    () =>
      whenIdle(() =>
        precacheDemos({
          verticals: cycleVerticals(CYCLE),
          fetchSnapshot: fetchDemoSnapshot,
          warmImage,
          saveData: Boolean(window.navigator.connection?.saveData)
        })
      ),
    []
  )
