import React from 'react'
import { expect, test, vi } from 'vitest'

import Fullscreen from '../../../../../src/components/pages/cli/fullscreen'
import { renderMarkup } from '../../../../utils/render-markup'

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
