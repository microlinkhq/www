import { describe, expect, test } from 'vitest'

import {
  CONTENT,
  CRATE_RESPONSE
} from '../../../../../../src/components/pages/use-cases/scraping/page-api-data'
import {
  API_KEY,
  run,
  TEST_TIMEOUT,
  testLiveExamples
} from '../../../../../utils/live-examples'
import {
  printedBy,
  printsMore,
  runSnippet
} from '../../../../../utils/run-snippet'

const microlink = {
  network: async (url, network, options) => {
    const { data, code, message } = await run({
      ...options,
      url,
      network,
      meta: false
    })
    if (code) throw new Error(`${code}: ${message}`)
    return data.network
  }
}

const { steps } = CONTENT.how
const { url, params } = steps.find(step => step.request).request

describe.skipIf(!API_KEY)('snippets on the page API use case', () => {
  test.concurrent.each(steps.filter(({ sdk }) => sdk))(
    '$label prints what the page shows',
    async ({ sdk }) => {
      const shown = printedBy(sdk)
      expect(shown).not.toEqual([])
      expect(await runSnippet(sdk, microlink)).toEqual(
        printsMore(sdk) ? expect.arrayContaining(shown) : shown
      )
    },
    TEST_TIMEOUT
  )
})

testLiveExamples('request on the page API use case', [
  {
    id: 'the single call',
    request: { url, ...params },
    response: CRATE_RESPONSE.data
  }
])
