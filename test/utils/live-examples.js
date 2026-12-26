import { describe, expect, test } from 'vitest'

import { flattenObject } from '../../src/helpers/mql-code'
import { matchesExcerpt } from './match-excerpt'

export const API_KEY = process.env.MICROLINK_API_KEY
export const TEST_TIMEOUT = 60_000

export const run = async ({ apiKey, network = [], ...query }) => {
  const url = new URL('https://pro.microlink.io')
  Object.entries(flattenObject({ ...query, force: true })).forEach(
    ([key, value]) => url.searchParams.set(key, value)
  )
  ;[network]
    .flat()
    .forEach(pattern => url.searchParams.append('network', pattern))
  const response = await fetch(url, { headers: { 'x-api-key': API_KEY } })
  return response.json()
}

export const testLiveExamples = (name, examples) =>
  describe.skipIf(!API_KEY)(name, () => {
    test.concurrent.each(examples)(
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
