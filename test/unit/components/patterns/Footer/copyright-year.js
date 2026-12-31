// @vitest-environment happy-dom
import React from 'react'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { expect, test, vi } from 'vitest'

import Footer from '../../../../../src/components/patterns/Footer/Footer'
import theme from '../../../../../src/theme'
import { buildThenVisit } from '../../../../utils/build-then-visit'

vi.mock('helpers/template', () => ({
  template: value => value
}))

const page = (
  <ServerLocation url='/'>
    <ThemeProvider theme={theme}>
      <Footer />
    </ThemeProvider>
  </ServerLocation>
)

test('a page built last year hydrates without an error and shows the new year', async () => {
  const { served, shown, errors } = await buildThenVisit(page, {
    builtAt: '2026-12-15T12:00:00Z',
    visitedAt: '2027-01-15T12:00:00Z'
  })

  expect(served).toContain('© 2026 Microlink')
  expect(shown).toContain('© 2027 Microlink')
  expect(errors).toEqual([])
})
