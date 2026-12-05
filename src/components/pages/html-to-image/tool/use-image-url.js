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

const isSameSource = (source, html, options, values) =>
  source !== null &&
  source.html === html &&
  source.options === options &&
  source.values === values

export const useImageUrl = (html, options, values) => {
  const [state, setState] = useState(EMPTY_IMAGE_URL)
  const [source, setSource] = useState(null)

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(async () => {
      if (!html.trim()) {
        setState(EMPTY_IMAGE_URL)
        setSource({ html, options, values })
        return
      }
      const state = await buildRender(html, options, values).then(
        imageUrlState,
        () => EMPTY_IMAGE_URL
      )
      if (cancelled) return
      setState(state)
      setSource({ html, options, values })
    }, URL_DEBOUNCE_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [html, options, values])

  return isSameSource(source, html, options, values)
    ? state
    : { ...state, url: '' }
}
