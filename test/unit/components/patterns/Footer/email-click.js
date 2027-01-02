// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { afterEach, expect, test, vi } from 'vitest'

import Footer from '../../../../../src/components/patterns/Footer/Footer'
import theme from '../../../../../src/theme'

vi.mock('helpers/template', () => ({
  template: value => value
}))

afterEach(() => vi.unstubAllGlobals())

test('a click on the large email address is reported from the footer', async () => {
  const gtag = vi.fn()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe () {}
      unobserve () {}
      disconnect () {}
    }
  )
  window.gtag = gtag
  const root = createRoot(
    document.body.appendChild(document.createElement('div'))
  )
  await act(async () =>
    root.render(
      <ServerLocation url='/'>
        <ThemeProvider theme={theme}>
          <Footer />
        </ThemeProvider>
      </ServerLocation>
    )
  )

  const email = document.querySelector('a[aria-label="hello@microlink.io"]')
  email.addEventListener('click', event => event.preventDefault())
  await act(async () => email.click())

  expect(gtag).toHaveBeenCalledExactlyOnceWith('event', 'ui_click', {
    name: 'Email',
    location: 'Footer'
  })
  await act(async () => root.unmount())
  delete window.gtag
})
