import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { Hero } from '../../../../../../src/components/pages/sharing-debugger/hero'

const LOGO = 'https://stripe.com/logo.png'

vi.mock('components/patterns/FetchProvider', () => ({
  default: ({ children }) =>
    children({
      status: 'fetched',
      doFetch () {},
      data: {
        url: 'https://stripe.com/',
        title: 'Stripe',
        logo: { url: 'https://stripe.com/logo.png' }
      },
      error: null
    })
}))

vi.mock('components/hook/use-forced-error', () => ({
  useForcedError: () => null
}))

vi.mock(
  '../../../../../../src/components/pages/sharing-debugger/hero/use-sharing-debugger-state',
  async importOriginal => ({
    ...(await importOriginal()),
    useSharingDebuggerState: () => ({
      query: { url: 'stripe.com' },
      hasQuery: true,
      inputError: '',
      setInputError () {},
      currentAnalyzedUrl: 'stripe.com',
      setCurrentAnalyzedUrl () {},
      selectedPlatform: 'x',
      setSelectedPlatform () {},
      inputUrl: 'stripe.com',
      setInputUrl () {},
      showValidation: false,
      setShowValidation () {},
      isDefaultDemo: false,
      setIsDefaultDemo () {},
      doFetchRef: { current: null },
      prevFetchStatusRef: { current: 'fetched' }
    })
  })
)

describe('sharing debugger Hero', () => {
  test('shows the logo of the analyzed url in the field', () => {
    expect(renderMarkup(<Hero />)).toContain(LOGO)
  })
})
