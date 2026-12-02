import { FIRST_URL } from '../shared'
import { SAVED_EXAMPLE } from '../saved-example'

export const MAX_HISTORY = 6

export const SCALED_URLS = [FIRST_URL, 'https://nav.al/david-deutsch']

export const DEFAULT_HISTORY = [
  SAVED_EXAMPLE.url,
  ...SCALED_URLS,
  'https://plausible.io'
]

export const addToHistory = (history, url) => {
  const filtered = history.filter(u => u !== url)
  return [url, ...filtered].slice(0, MAX_HISTORY)
}
