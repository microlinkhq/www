import React from 'react'
import { describe, expect, test } from 'vitest'

import { ApiErrorBody } from '../../../../../src/components/patterns/ApiError/ApiError.js?css-prop'
import { ErrorModal } from '../../../../../src/components/patterns/ApiError/ErrorModal'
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

describe('a reason taller than the error modal frame', () => {
  const { css } = renderStyles(
    <ErrorModal error={{ code: 'EUNREACHABLE', message: REASON }} />
  )

  test('scrolls under the header inside a window no taller than the frame', () => {
    expect(css).toContain('max-height:100%')
    expect(css).toContain('flex-direction:column')
    expect(css).toContain('min-height:0')
    expect(css).toContain('overflow-y:auto')
  })
})
