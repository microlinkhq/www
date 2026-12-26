import { describe, expect, test } from 'vitest'

import {
  CONTENT,
  CRATE_RESPONSE
} from '../../../../../../src/components/pages/use-cases/scraping/page-api-data'
import { matchesExcerpt } from '../../../../../utils/match-excerpt'
import { printedBy, runSnippet } from '../../../../../utils/run-snippet'

const API_KEY = process.env.MICROLINK_API_KEY
const TEST_TIMEOUT = 60_000

const request = async (url, params) => {
  const endpoint = new URL('https://pro.microlink.io')
  Object.entries({ url, meta: false, force: true, ...params }).forEach(
    ([key, value]) =>
      [value].flat().forEach(item => endpoint.searchParams.append(key, item))
  )
  const response = await fetch(endpoint, { headers: { 'x-api-key': API_KEY } })
  return response.json()
}

const microlink = {
  network: async (url, network, options) => {
    const { data, code, message } = await request(url, { ...options, network })
    if (code) throw new Error(`${code}: ${message}`)
    return data.network
  }
}

const { steps } = CONTENT.how

describe.skipIf(!API_KEY)('examples on the page API use case', () => {
  test.concurrent.each(steps.filter(({ sdk }) => sdk))(
    '$label prints what the page shows',
    async ({ sdk }) => {
      expect(await runSnippet(sdk, microlink)).toEqual(
        expect.arrayContaining(printedBy(sdk))
      )
    },
    TEST_TIMEOUT
  )

  test.concurrent(
    'the single call returns what the page shows',
    async () => {
      const { url, params } = steps.find(step => step.request).request
      expect(matchesExcerpt(await request(url, params), CRATE_RESPONSE)).toBe(
        true
      )
    },
    TEST_TIMEOUT
  )
})
