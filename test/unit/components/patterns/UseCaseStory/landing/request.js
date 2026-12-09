import { describe, expect, test } from 'vitest'

import { mqlCode } from '../../../../../../src/helpers/mql-code'
import { mqlCodeFor } from '../../../../../../src/components/patterns/UseCaseStory/landing/request'

const URL = 'https://www.instagram.com/p/DKxwlfeyIbc/'
const PARAMS = { data: { likes: { evaluate: 'document.title' } } }

describe('mqlCodeFor', () => {
  test('spreads the params next to the url', () => {
    expect(mqlCodeFor({ url: URL, params: PARAMS })).toEqual({
      url: URL,
      ...PARAMS
    })
  })

  test('adds a placeholder api key only on pro requests', () => {
    expect(mqlCodeFor({ url: URL })).not.toHaveProperty('apiKey')
    expect(mqlCodeFor({ url: URL, pro: true })).toEqual({
      url: URL,
      apiKey: 'YOUR_API_KEY'
    })
  })

  test('feeds a snippet per language that targets the pro endpoint', () => {
    const { url, ...options } = mqlCodeFor({
      url: URL,
      params: PARAMS,
      pro: true
    })
    const snippets = mqlCode(url, options)
    expect(Object.keys(snippets)).toContain('cURL')
    expect(snippets.cURL).toContain('pro.microlink.io')
    expect(snippets.cURL).toContain('x-api-key')
    expect(snippets.cURL).toContain('data.likes.evaluate')
  })
})
