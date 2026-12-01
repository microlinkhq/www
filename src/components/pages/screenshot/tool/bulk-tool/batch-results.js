import { extractNerdStats } from 'components/patterns/NerdStats/NerdStats'

export const createSkippedResult = url => ({
  url,
  success: false,
  duration: null,
  error: {
    code: 'ERATE',
    message: 'Skipped: daily limit reached'
  }
})

export const getResponseDetails = response => ({
  nerdStats: extractNerdStats(response?.response?.headers),
  responseData: JSON.stringify(
    { status: response.status, data: response.data },
    null,
    2
  )
})

export const getBatchTotals = results => ({
  totalMs: results.reduce((sum, r) => sum + (r.duration ?? 0), 0),
  totalBytes: results.reduce((sum, r) => sum + (r.sizeBytes ?? 0), 0)
})
