import React from 'react'
import { expect, test, vi } from 'vitest'

import ExtensionsPage from '../../../../src/pages/extensions'
import { CDN_EDGES } from '../../../../src/helpers/cdn-edges'
import { renderMarkup, textOf } from '../../../utils/render-markup'

vi.mock('components/patterns/Layout', () => ({
  default: ({ children }) => children
}))
vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))

test('/extensions reads the CDN edge count from the shared data', () => {
  const page = textOf(renderMarkup(<ExtensionsPage />, { url: '/extensions' }))
  expect(page).toContain(`${CDN_EDGES} CDN edges`)
})
