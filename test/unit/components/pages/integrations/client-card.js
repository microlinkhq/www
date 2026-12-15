import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  ClientAction,
  ClientCard,
  isExternal
} from '../../../../../src/components/pages/integrations/client-card'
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
    const vscode = clientById('vscode')
    expect(renderMarkup(<ClientCard client={vscode} />)).not.toContain('<img')
    const dom = await mountInFakeDom(<ClientCard client={vscode} />)
    const [logo] = dom.all(node => node.nodeName === 'IMG')
    expect(logo.attributes.src).toContain('code.visualstudio.com')
    expect(dom.props(logo).onError).toBe(hideFailedLogo)
  })
})

describe('integrations client action', () => {
  test('a web install is a button that opens in a new tab', () => {
    const html = renderMarkup(<ClientAction client={clientById('claude')} />)
    expect(html).toContain('href="https://claude.ai/customize/connectors?')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('Add to Claude')
  })

  test('an editor install opens in place and tells touch visitors to use a computer', () => {
    const html = renderMarkup(<ClientAction client={clientById('cursor')} />)
    expect(html).toContain(
      'href="cursor://anysphere.cursor-deeplink/mcp/install?'
    )
    expect(html).not.toContain('target="_blank"')
    expect(html).not.toContain('rel=')
    expect(html).toContain('Open this page on your computer to install it.')
  })

  test('a CLI shows the exact command it copies', () => {
    const html = renderMarkup(<ClientAction client={clientById('codex')} />)
    expect(html).toContain(
      'codex mcp add microlink --url https://mcp.microlink.io</code>'
    )
    expect(html).not.toContain('href=')
  })

  test('https and http open off-site, a site path or an app deeplink does not', () => {
    expect(isExternal('https://claude.ai/new')).toBe(true)
    expect(isExternal('http://example.com/setup')).toBe(true)
    expect(isExternal('/integrations')).toBe(false)
    expect(isExternal('/go?to=https://claude.ai')).toBe(false)
    expect(isExternal('cursor://anysphere.cursor-deeplink/mcp/install')).toBe(
      false
    )
  })

  test('every client with a link names its call to action', () => {
    AGENT_CLIENTS.filter(client => client.install.href).forEach(client =>
      expect(client.install.cta, client.id).toBeTruthy()
    )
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
