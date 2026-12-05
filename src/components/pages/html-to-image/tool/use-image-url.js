import { useEffect, useState } from 'react'
import { buildRender, exceedsUrlLimit } from 'helpers/html-to-image'

const URL_DEBOUNCE_MS = 250

export const EMPTY_IMAGE_URL = { url: '', mqlCode: null, tooLarge: false }

export const imageUrlState = ({ url, target, query }) =>
  exceedsUrlLimit(url)
    ? { ...EMPTY_IMAGE_URL, tooLarge: true }
    : {
        url,
        mqlCode: { url: target, ...query, embed: 'screenshot.url' },
        tooLarge: false
      }

export const useImageUrl = (html, options, values) => {
  const [state, setState] = useState(EMPTY_IMAGE_URL)

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      if (!html.trim()) {
        setState(EMPTY_IMAGE_URL)
        return
      }
      const state = await buildRender(html, options, values).then(
        imageUrlState,
        () => EMPTY_IMAGE_URL
      )
      if (!cancelled) setState(state)
    }, URL_DEBOUNCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [html, options, values])

  return state
}
