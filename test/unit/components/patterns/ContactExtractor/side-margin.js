import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { EMAIL_TOOL } from '../../../../../src/components/pages/email-extractor/shared'
import { PHONE_TOOL } from '../../../../../src/components/pages/phone-number-extractor/shared'
import { Hero } from '../../../../../src/components/patterns/ContactExtractor/hero'
import { ContactsResult } from '../../../../../src/components/patterns/ContactExtractor/result'
import { stylesPerScreen } from '../../../../utils/styles-per-screen'

const styledDiv = vi.hoisted(() => async () => {
  const { styleOf } = await import('../../../../utils/style-of')
  return {
    default: ({ css, children }) => (
      <div data-style={css && styleOf(css)}>{children}</div>
    )
  }
})
const nothing = vi.hoisted(() => () => ({ default: () => null }))

vi.mock('components/elements/Box', styledDiv)
vi.mock('components/elements/Flex', styledDiv)
vi.mock('components/elements/Text', styledDiv)
vi.mock('components/elements/Heading', nothing)
vi.mock('components/patterns/Caption/Caption', nothing)
vi.mock('components/patterns/Tools/ToolHighlights', () => ({
  ToolHighlights: () => null
}))
vi.mock('components/patterns/Tools/UrlForm', () => ({ UrlForm: () => null }))
vi.mock('components/patterns/Tools/ToolExamples', () => ({
  ToolExamples: () => null
}))
vi.mock('components/patterns/Tools/ToolLoadingState', () => ({
  ToolLoadingState: () => null
}))
vi.mock(
  '../../../../../src/components/patterns/ContactExtractor/hero/country-field',
  () => ({ CountryField: () => null })
)
vi.mock(
  '../../../../../src/components/patterns/ContactExtractor/hero/use-contact-extractor-state',
  () => ({
    useContactExtractorState: () => ({
      input: 'page',
      countries: [],
      page: { inputUrl: '', isLoading: true },
      pasted: { text: '' }
    })
  })
)

const CARD_INSET_ON_TABLET = ['0px', '0px', '16px', '0px']
const NOTHING = {
  emails: [],
  phones: [],
  countries: [],
  pageUrl: 'https://www.example.com'
}

describe.each([
  ['email', EMAIL_TOOL],
  ['phone number', PHONE_TOOL]
])('%s extractor side margin', (_, tool) => {
  test.each([
    [
      'empty result',
      <ContactsResult key='result' tool={tool} result={NOTHING} />
    ],
    ['loading', <Hero key='hero' tool={tool} />]
  ])('the %s card keeps off the screen edges on tablets', (_, element) => {
    for (const side of ['marginLeft', 'marginRight']) {
      expect(stylesPerScreen(element, side)).toEqual([CARD_INSET_ON_TABLET])
    }
  })
})
