import React from 'react'
import { describe, expect, test } from 'vitest'

import { ClientCard } from '../../../../../src/components/pages/integrations/client-card'
import { hideFailedLogo } from '../../../../../src/components/pages/home/hero/connect-menu'
import { buildLaunchPrompt } from '../../../../../src/components/pages/integrations/example-card'
import {
  AGENT_CLIENTS,
  clientById
} from '../../../../../src/helpers/agent-clients'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

describe('integrations client card', () => {
  test('each hub card links to its client page and keeps its anchor', () => {
    AGENT_CLIENTS.forEach(client => {
      const html = renderMarkup(<ClientCard client={client} />)
      expect(html, client.id).toContain(`href="/integrations/${client.id}"`)
      expect(html, client.id).toContain(`id="${client.id}"`)
      expect(html, client.id).toContain(`Covers ${client.covers}.`)
    })
  })

  test('the logo renders after mount, so its error handler is always attached', async () => {
    const perplexity = clientById('perplexity')
    expect(renderMarkup(<ClientCard client={perplexity} />)).not.toContain(
      '<img'
    )
    const dom = await mountInFakeDom(<ClientCard client={perplexity} />)
    const [logo] = dom.all(node => node.nodeName === 'IMG')
    expect(logo.attributes.src).toContain('perplexity.ai')
    expect(dom.props(logo).onError).toBe(hideFailedLogo)
  })
})

describe('example launch prompt', () => {
  test('points an unconnected agent at the setup hub, nothing more technical', () => {
    const prompt = buildLaunchPrompt('Screenshot example.com', 'screenshot')
    expect(prompt).toContain('`microlink_screenshot`')
    expect(prompt).toContain('Screenshot example.com')
    expect(prompt).toContain(
      'If Microlink is not connected yet, set it up from microlink.io/integrations first.'
    )
    expect(prompt).not.toMatch(/npx|your-api-key|integrations\/mcp|\/agents/)
  })
})
