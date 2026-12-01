import { useEffect } from 'react'

import { useBatch } from 'components/pages/screenshot/tool/bulk-tool/use-batch'

export const usePdfBatch = () => {
  const batch = useBatch()
  const { setBulkState, setBulkProgress, setBulkResults, setBulkTotalMs } =
    batch

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('error') !== 'rate-limit') return
    const fakeResults = [
      {
        url: 'https://example.com',
        success: false,
        duration: 150,
        error: {
          code: 'ERATE',
          message: 'Daily limit reached'
        }
      },
      {
        url: 'https://github.com',
        success: false,
        duration: 120,
        error: { code: 'ERATE', message: 'Skipped: daily limit reached' }
      },
      {
        url: 'https://google.com',
        success: false,
        duration: 110,
        error: { code: 'ERATE', message: 'Skipped: daily limit reached' }
      }
    ]
    setBulkState('done')
    setBulkProgress({ current: 3, total: 3, currentUrl: '' })
    setBulkResults(fakeResults)
    setBulkTotalMs(380)
  }, [setBulkState, setBulkProgress, setBulkResults, setBulkTotalMs])

  return batch
}
