export const createSkippedResult = url => ({
  url,
  success: false,
  duration: null,
  error: {
    code: 'ERATE',
    message: 'Skipped: daily limit reached'
  }
})

export const getBatchTotals = results => ({
  totalMs: results.reduce((sum, r) => sum + (r.duration ?? 0), 0),
  totalBytes: results.reduce((sum, r) => sum + (r.sizeBytes ?? 0), 0)
})
