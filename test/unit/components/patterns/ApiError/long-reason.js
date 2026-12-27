import React from 'react'
import { describe, expect, test } from 'vitest'

import { ApiErrorBody } from '../../../../../src/components/patterns/ApiError/ApiError.js?css-prop'
import { FailedRequest } from '../../../../../src/components/patterns/Tools/bulk/FailedRequests.js?css-prop'
import { renderStyles, styleOf } from '../../../../utils/render-styles'

const REASON = `The URL https://example.com/${'a'.repeat(200)} did not respond.`

const wrapOfReason = element => {
  const { html, css } = renderStyles(element)
  const [tag] = html.match(/<\w+[^<>]*>(?=The URL )/)
  return styleOf(tag, css, 'overflow-wrap')
}

describe('a reason with a long URL wraps inside its box', () => {
  test('in the shared error body', () => {
    expect(
      wrapOfReason(<ApiErrorBody code='EUNREACHABLE' fallback={REASON} />)
    ).toBe('anywhere')
  })

  test('in a failed row of a bulk run', () => {
    expect(
      wrapOfReason(
        <FailedRequest
          r={{ url: 'https://example.com', error: { message: REASON } }}
        />
      )
    ).toBe('anywhere')
  })
})
