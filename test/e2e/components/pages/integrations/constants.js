import { expect, test } from 'vitest'

import { DEMO_VIDEO_URL } from '../../../../../src/components/pages/integrations/constants'

const REQUEST_TIMEOUT = 15_000

test(
  'the demo video is served',
  async () => {
    const response = await fetch(DEMO_VIDEO_URL, {
      method: 'HEAD',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT)
    })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('video/mp4')
  },
  REQUEST_TIMEOUT + 1_000
)
