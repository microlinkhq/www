// @vitest-environment happy-dom
import React, { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import Footer from '../../../../../src/components/patterns/Footer/Footer'
import theme from '../../../../../src/theme'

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

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers({ toFake: ['Date'] })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('a page built last year hydrates without an error and shows the new year', async () => {
  vi.setSystemTime('2026-12-15T12:00:00Z')
  const container = document.createElement('div')
  container.innerHTML = renderToString(page)
  expect(container.textContent).toContain('© 2026 Microlink')

  vi.setSystemTime('2027-01-15T12:00:00Z')
  const errors = []
  let root
  await act(async () => {
    root = hydrateRoot(container, page, {
      onRecoverableError: error => errors.push(error.message)
    })
  })

  expect(errors).toEqual([])
  expect(container.textContent).toContain('© 2027 Microlink')
  await act(async () => root.unmount())
})
