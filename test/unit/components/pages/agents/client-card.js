import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { ClientCard } from '../../../../../src/components/pages/agents/client-card'
import { hideFailedLogo } from '../../../../../src/components/pages/home/hero/connect-menu'
import { buildLaunchPrompt } from '../../../../../src/components/pages/agents/example-card'
import { CONNECT_GROUPS } from '../../../../../src/components/pages/home/hero/connect-options'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const client = id =>
  CONNECT_GROUPS.flatMap(group => group.clients).find(entry => entry.id === id)

describe('agents client card', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('a web install opens in a new tab under its call to action', () => {
    const html = renderMarkup(<ClientCard client={client('claude')} />)
    expect(html).toContain('href="https://claude.ai/customize/connectors?')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('aria-label="Add to Claude"')
  })

  test('an editor install opens in place and tells touch visitors to use a computer', () => {
    const html = renderMarkup(<ClientCard client={client('cursor')} />)
    expect(html).toContain(
      'href="cursor://anysphere.cursor-deeplink/mcp/install?'
    )
    expect(html).not.toContain('target="_blank"')
    expect(html).not.toContain('rel=')
    expect(html).toContain('Open this page on your computer to install it.')
  })

  test('a CLI shows the exact command it copies', () => {
    const html = renderMarkup(<ClientCard client={client('codex')} />)
    expect(html).toContain('<code class="')
    expect(html).toContain(
      'codex mcp add microlink --url https://mcp.microlink.io</code>'
    )
    expect(html).not.toContain('href=')
  })

  test('the logo renders after mount, so its error handler is always attached', async () => {
    expect(
      renderMarkup(<ClientCard client={client('vscode')} />)
    ).not.toContain('<img')
    const dom = await mountInFakeDom(<ClientCard client={client('vscode')} />)
    const [logo] = dom.all(node => node.nodeName === 'IMG')
    expect(logo.attributes.src).toContain('code.visualstudio.com')
    expect(dom.props(logo).onError).toBe(hideFailedLogo)
  })

  test('every client with a link names its call to action', () => {
    CONNECT_GROUPS.flatMap(group => group.clients)
      .filter(entry => entry.href)
      .forEach(entry => expect(entry.cta, entry.id).toBeTruthy())
  })
})

describe('example launch prompt', () => {
  test('points an unconnected agent at the remote server and the agents page', () => {
    const prompt = buildLaunchPrompt('Screenshot example.com', 'screenshot')
    expect(prompt).toContain('`microlink_screenshot`')
    expect(prompt).toContain('Screenshot example.com')
    expect(prompt).toContain('https://mcp.microlink.io')
    expect(prompt).toContain('https://microlink.io/agents')
    expect(prompt).not.toMatch(/npx|your-api-key|integrations\/mcp/)
  })
})
