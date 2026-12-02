import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import { expect, test, vi } from 'vitest'

import Fullscreen from '../../../../../src/components/pages/cli/fullscreen'
import { renderMarkup } from '../../../../utils/render-markup'
import themeSpec from '../../../../../src/theme'

vi.mock('@xterm/xterm/css/xterm.css', () => ({}))
vi.mock(
  '../../../../../src/components/pages/cli/shared',
  async importOriginal => ({
    ...(await importOriginal()),
    XTERM_PROMPT_CARET_CSS: {},
    XTERM_SURFACE_CSS: {}
  })
)
vi.mock('../../../../../src/components/pages/cli/use-cli-terminal', () => ({
  useCliTerminal: () => {}
}))

test('/terminal links to the CLI page, so it is not a dead end', () => {
  const markup = renderMarkup(<Fullscreen />, { url: '/terminal' })
  const links = [...markup.matchAll(/<a [^>]*href="([^"]+)"/g)].map(
    ([, href]) => href
  )
  expect(links).toContain('/integrations/cli')
})

const hoverColorsOf = (css, markup) => {
  const [, classes] = markup.match(
    /<span class="([^"]+)"[^>]*><a [^>]*href="\/integrations\/cli"/
  )
  const names = new Set(classes.split(' '))
  return [...css.matchAll(/\.([\w-]+):hover[^{]*\{[^}]*color:([^;}]+)/g)]
    .filter(([, name]) => names.has(name))
    .map(([, , color]) => color.trim())
}

test('the CLI link gets lighter on hover, not dark blue on black', () => {
  const sheet = new ServerStyleSheet()
  const markup = renderToStaticMarkup(
    sheet.collectStyles(
      <ServerLocation url='/terminal'>
        <ThemeProvider theme={themeSpec}>
          <Fullscreen />
        </ThemeProvider>
      </ServerLocation>
    )
  )
  const css = sheet.getStyleTags()
  sheet.seal()
  const hover = hoverColorsOf(css, markup)
  expect(hover.length).toBeGreaterThan(0)
  expect(hover.at(-1)).toBe(themeSpec.colors.white)
})
