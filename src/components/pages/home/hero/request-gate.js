export const bundledSnapshotOutcome = ({ id, currentId, cached, apiUrl }) => {
  if (id !== currentId) return 'stale'
  if (cached && cached.body && cached.apiUrl === apiUrl) return 'hit'
  return 'miss'
}

export const invalidateCyclingRequest = (userTook, reqId) =>
  userTook ? reqId : reqId + 1

export const cancelInFlight = reqId => reqId + 1

export const settleCancelledRequest = (req, previous) => {
  if (req.status !== 'loading') return req
  if (previous && previous.status !== 'loading') return previous
  return { ...req, status: 'idle' }
}

export const cacheSnapshotResult = (cache, vertical, snapshot) => {
  if (!snapshot) cache.delete(vertical)
  return snapshot
}
