import { describe, expect, test } from 'vitest'

import { TESTED_REQUESTS } from '../../../../../src/components/pages/firecrawl/tested-requests'
import { flattenObject } from '../../../../../src/helpers/mql-code'
import { matchesExcerpt } from '../../../../utils/match-excerpt'

const API_KEY = process.env.MICROLINK_API_KEY
const TEST_TIMEOUT = 60_000

const run = async ({ apiKey, ...query }) => {
  const url = new URL('https://pro.microlink.io')
  Object.entries(flattenObject({ ...query, force: true })).forEach(
    ([key, value]) => url.searchParams.set(key, value)
  )
  const response = await fetch(url, { headers: { 'x-api-key': API_KEY } })
  return response.json()
}

describe.skipIf(!API_KEY)('requests on the Firecrawl page', () => {
  test.concurrent.each(TESTED_REQUESTS)(
    '$id returns what the page shows',
    async ({ request, response }) => {
      const { data, code, message } = await run(request)
      expect(
        matchesExcerpt(data, response),
        code ? `${code}: ${message}` : 'the response differs from the page'
      ).toBe(true)
    },
    TEST_TIMEOUT
  )
})
