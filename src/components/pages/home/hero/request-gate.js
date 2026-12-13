export const bundledSnapshotOutcome = ({ id, currentId, cached, apiUrl }) => {
  if (id !== currentId) return 'stale'
  if (cached && cached.body && cached.apiUrl === apiUrl) return 'hit'
  return 'miss'
}

export const invalidateCyclingRequest = (userTook, reqId) =>
  userTook ? reqId : reqId + 1

export const cancelInFlight = reqId => reqId + 1

export const trackRequestUpdate = (current, update) => {
  const next = typeof update === 'function' ? update(current) : update
  if (next.status !== 'loading') return next
  const settled = current.status === 'loading' ? current.settled : current
  return settled ? { ...next, settled } : next
}

export const settleCancelledRequest = req => {
  if (req.status !== 'loading') return req
  const settled = req.settled
  if (settled && settled.status !== 'loading') return settled
  return { ...req, status: 'idle' }
}

export const cacheSnapshotResult = (cache, key, snapshot) => {
  if (!snapshot) cache.delete(key)
  return snapshot
}

export const LOADING_DELAY_MS = 150

export const armLoading = (id, currentId, setReq, loading, schedule) =>
  schedule(() => {
    if (id === currentId()) setReq(loading)
  })
