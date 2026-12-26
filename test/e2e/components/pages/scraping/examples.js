import { describe, expect, test } from 'vitest'

import { LIVE_EXAMPLES } from '../../../../../src/components/pages/scraping/examples'
import { flattenObject } from '../../../../../src/helpers/mql-code'
import { matchesExcerpt } from '../../../../utils/match-excerpt'

const API_KEY = process.env.MICROLINK_API_KEY
const TEST_TIMEOUT = 60_000

const run = async ({ apiKey, ...query }) => {
  const url = new URL('https://pro.microlink.io')
  Object.entries(flattenObject(query)).forEach(([key, value]) =>
    url.searchParams.set(key, value)
  )
  const response = await fetch(url, { headers: { 'x-api-key': API_KEY } })
  const { data } = await response.json()
  return data
}

describe.skipIf(!API_KEY)('examples on the scraping page', () => {
  test.concurrent.each(LIVE_EXAMPLES)(
    '$id returns what the page shows',
    async ({ request, response }) => {
      const data = await run(request)
      expect(
        matchesExcerpt(data, response),
        JSON.stringify(data).slice(0, 2000)
      ).toBe(true)
    },
    TEST_TIMEOUT
  )
})
