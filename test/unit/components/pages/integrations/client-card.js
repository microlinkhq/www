import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { ClientCard } from '../../../../../src/components/pages/integrations/client-card'
import { hideFailedLogo } from '../../../../../src/components/pages/home/hero/connect-menu'
import {
  AGENT_CLIENTS,
  clientById
} from '../../../../../src/helpers/agent-clients'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

let dom

afterEach(async () => {
  await dom?.unmount()
  dom = undefined
  vi.unstubAllGlobals()
})

describe('integrations client card', () => {
  test('each hub card links to its client page and keeps its anchor', () => {
    AGENT_CLIENTS.forEach(client => {
      const html = renderMarkup(<ClientCard client={client} />)
      expect(html, client.id).toContain(`href="/integrations/${client.id}"`)
      expect(html, client.id).toContain(`id="${client.id}"`)
      expect(html, client.id).toContain(client.summary)
    })
  })

  test('the logo renders after mount, so its error handler is always attached', async () => {
    const perplexity = clientById('perplexity')
    expect(renderMarkup(<ClientCard client={perplexity} />)).not.toContain(
      '<img'
    )
    dom = await mountInFakeDom(<ClientCard client={perplexity} />)
    const [logo] = dom.all(node => node.nodeName === 'IMG')
    expect(logo.attributes.src).toContain('perplexity.ai')
    expect(dom.props(logo).onError).toBe(hideFailedLogo)
  })

  test('the card lifts only for a fine pointer that wants motion', () => {
    const sheet = new ServerStyleSheet()
    renderMarkup(
      sheet.collectStyles(<ClientCard client={clientById('perplexity')} />)
    )
    const css = sheet.getStyleTags().replace(/\s/g, '')
    sheet.seal()
    const at = css.indexOf(
      '(hover:hover)and(pointer:fine)and(prefers-reduced-motion:no-preference)'
    )
    expect(css.slice(at, at + 500)).toContain('translateY(-2px)')
  })
})
