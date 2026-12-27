import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { Hero } from '../../../../../../src/components/pages/sharing-debugger/hero'

const LOGO = 'https://stripe.com/logo.png'

const FETCHED = vi.hoisted(() => ({
  status: 'fetched',
  data: {
    url: 'https://stripe.com/',
    title: 'Stripe',
    logo: { url: 'https://stripe.com/logo.png' }
  },
  error: null
}))

const fetchState = vi.hoisted(() => ({ current: null }))

vi.mock('components/patterns/FetchProvider', () => ({
  default: ({ children }) =>
    children({ doFetch () {}, ...(fetchState.current ?? FETCHED) })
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

const GENERIC =
  'The request has been not processed. See the errors above to know why.'

describe('sharing debugger Hero failure', () => {
  test('shows why the request failed, not the generic sentence', () => {
    fetchState.current = {
      status: 'error',
      data: null,
      error: {
        code: 'EUNREACHABLE',
        message: `EUNREACHABLE, ${GENERIC}`,
        description: GENERIC,
        data: { url: 'The URL did not respond.' }
      }
    }
    const markup = renderMarkup(<Hero />)
    fetchState.current = null
    expect(markup).toContain('The URL did not respond.')
    expect(markup).not.toContain(GENERIC)
  })
})
