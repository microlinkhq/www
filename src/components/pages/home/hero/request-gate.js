export const bundledSnapshotOutcome = ({ id, currentId, cached, apiUrl }) => {
  if (id !== currentId) return 'stale'
  if (cached && cached.body && cached.apiUrl === apiUrl) return 'hit'
  return 'miss'
}

export const invalidateCyclingRequest = (userTook, reqId) =>
  userTook ? reqId : reqId + 1

export const cancelInFlight = reqId => reqId + 1

export const settleCancelledRequest = req =>
  req.status === 'loading' ? { ...req, status: 'idle' } : req

export const cacheSnapshotResult = (cache, vertical, snapshot) => {
  if (!snapshot) cache.delete(vertical)
  return snapshot
}
