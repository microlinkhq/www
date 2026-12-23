import { useCallback, useRef, useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import { useSavedResult } from 'components/hook/use-saved-result'
import {
  AWAITING_ASSET,
  nerdStatsOf,
  useApiRequest
} from 'components/patterns/BrowserHero/use-hero-request'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'

export const FIRST_URL = 'https://apple.com'
const FIRST_IMAGE_URL = 'https://cdn.microlink.io/www/apple.png'

export const DEFAULT_HISTORY = [
  FIRST_URL,
  'https://microlink.io',
  'https://unavatar.io'
]

export const useCapture = onRequestTiming => {
  const hero = useHeroState(FIRST_IMAGE_URL)
  const { setIsLoading, setNerdStats, setResult } = hero.request
  const [imgKey, setImgKey] = useState(0)
  const [imgVisible, setImgVisible] = useState(true)
  const hasImageRef = useRef(false)
  const awaitingSrcRef = useRef(null)
  const { isSaved, setFromResult } = useSavedResult(setResult)
  const request = useApiRequest(hero.request)

  const capture = useCallback(
    (url, query, { track } = {}) => {
      if (track) trackEvent('demo submit', { product: 'screenshot' })
      awaitingSrcRef.current = null
      return request(query, ({ res, json, elapsedMs }) => {
        onRequestTiming?.(elapsedMs, url)
        setNerdStats(nerdStatsOf(res, json?.data))

        const src = json.data?.screenshot?.url
        if (!src) return
        awaitingSrcRef.current = src
        setFromResult(src)
        setImgKey(key => key + 1)
        setImgVisible(false)
        return AWAITING_ASSET
      })
    },
    [request, onRequestTiming, setNerdStats, setFromResult]
  )

  const image = {
    screenshotSrc: hero.result,
    isSaved,
    imgKey,
    imgVisible,
    setImgVisible,
    setIsLoading,
    hasImageRef,
    awaitingSrcRef
  }

  return { hero, image, capture }
}
