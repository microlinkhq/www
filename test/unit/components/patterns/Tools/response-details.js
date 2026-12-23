import { describe, expect, test } from 'vitest'

import { getResponseDetails } from '../../../../../src/components/patterns/Tools/response-details'

describe('response details', () => {
  test('keeps only the status and data of a response', () => {
    const { responseData } = getResponseDetails({
      status: 'success',
      data: { url: 'https://a.com' },
      response: { headers: new Headers() }
    })
    expect(JSON.parse(responseData)).toEqual({
      status: 'success',
      data: { url: 'https://a.com' }
    })
  })

  test('throws on a missing response, so the batch records a failure', () => {
    expect(() => getResponseDetails(null)).toThrow()
  })
})
