import { describe, expect, test } from 'vitest'

import { authenticationAnswer } from '../../../../../../src/components/pages/pdf/lang/authentication-answer'
import toParagraphs from '../../../../../../src/components/patterns/Faq/to-paragraphs'
import toPlainText from '../../../../../../src/components/patterns/Faq/to-plain-text'

const answer = authenticationAnswer({
  wrapper: 'helper',
  sendCall: 'client.Do(req)',
  headerLine: 'req.Header.Set("x-api-key", key)'
})

describe('pdf authentication answer', () => {
  test('splits into the two paragraphs the FAQ renders', () => {
    expect(toParagraphs(answer)).toHaveLength(2)
  })

  test('stays readable as plain text for structured data', () => {
    expect(toPlainText(answer)).toContain(
      'The helper already builds a request, so add one line before client.Do(req): req.Header.Set("x-api-key", key). See the authentication docs and pricing.'
    )
  })
})
