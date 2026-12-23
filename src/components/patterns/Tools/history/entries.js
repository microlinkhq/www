const HISTORY_MAX_AGE_MS = 24 * 60 * 60 * 1000

export const addHistoryEntry = (entries, entry, limit) =>
  [entry, ...entries].slice(0, limit)

export const removeHistoryEntries = (entries, ids) =>
  entries.filter(entry => !ids.includes(entry.id))

export const dropExpiredEntries = stored => {
  if (!Array.isArray(stored)) return []
  const now = Date.now()
  const fresh = stored.filter(
    entry => now - entry.createdAt < HISTORY_MAX_AGE_MS
  )
  return fresh.length === stored.length ? stored : fresh
}
