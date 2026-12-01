export const MAX_HISTORY_ITEMS = 50
const HISTORY_MAX_AGE_MS = 24 * 60 * 60 * 1000

const toEntries = history => (Array.isArray(history) ? history : [])

export const addHistoryEntry = (history, entry) =>
  [entry, ...toEntries(history)].slice(0, MAX_HISTORY_ITEMS)

export const dropExpiredEntries = history => {
  if (!Array.isArray(history)) return []
  const now = Date.now()
  const fresh = history.filter(
    entry => now - entry.createdAt < HISTORY_MAX_AGE_MS
  )
  return fresh.length !== history.length ? fresh : history
}
