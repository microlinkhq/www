import { extractNerdStats } from 'components/patterns/NerdStats/NerdStats'

export const getResponseDetails = response => ({
  nerdStats: extractNerdStats(response.response?.headers),
  responseData: JSON.stringify(
    { status: response.status, data: response.data },
    null,
    2
  )
})
