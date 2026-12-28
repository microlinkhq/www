import { useEffect } from 'react'

import { CYCLE } from './constants'
import { PROVIDERS } from './providers'
import { precacheDemos, precacheKeys, whenIdle } from './precache-demos'
import { fetchDemoSnapshot } from './requests'

const warmImage = url => {
  const image = new window.Image()
  image.decoding = 'async'
  image.src = url
}

export const usePrecacheDemos = (cycle = CYCLE) =>
  useEffect(
    () =>
      whenIdle(() =>
        precacheDemos({
          keys: precacheKeys(cycle, PROVIDERS),
          fetchSnapshot: fetchDemoSnapshot,
          warmImage,
          saveData: Boolean(window.navigator.connection?.saveData)
        })
      ),
    [cycle]
  )
