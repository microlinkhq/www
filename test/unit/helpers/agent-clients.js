import { describe, expect, test } from 'vitest'

import { AGENT_CLIENTS, clientById } from '../../../src/helpers/agent-clients'
import { MCP_SERVER_URL } from '../../../src/helpers/agent-setup'

const install = id => clientById(id).install

describe('agent client install actions', () => {
  test('Claude opens the Add custom connector dialog prefilled with the Microlink server', () => {
    const url = new URL(install('claude').href)
    expect(url.origin + url.pathname).toBe(
      'https://claude.ai/customize/connectors'
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      modal: 'add-custom-connector',
      connectorName: 'Microlink',
      connectorUrl: MCP_SERVER_URL
    })
  })

  test('chat apps without an install link copy the MCP URL', () => {
    ;['chatgpt', 'grok'].forEach(id => {
      expect(install(id).href, id).toBeUndefined()
      expect(install(id).copy, id).toBe(MCP_SERVER_URL)
    })
  })

  test('coding agents with a CLI copy the one command that adds the remote server', () => {
    expect(install('claude-code').copy).toBe(
      'claude mcp add --scope user --transport http microlink https://mcp.microlink.io'
    )
    expect(install('codex').copy).toBe(
      'codex mcp add microlink --url https://mcp.microlink.io'
    )
    expect(install('gemini-cli').copy).toBe(
      'gemini mcp add --scope user --transport http microlink https://mcp.microlink.io'
    )
  })

  test('Cursor installs the remote server through its mcp/install deeplink', () => {
    const url = new URL(install('cursor').href)
    expect(url.protocol + '//' + url.host + url.pathname).toBe(
      'cursor://anysphere.cursor-deeplink/mcp/install'
    )
    expect(url.searchParams.get('name')).toBe('microlink')
    expect(
      JSON.parse(
        Buffer.from(url.searchParams.get('config'), 'base64').toString()
      )
    ).toEqual({ url: MCP_SERVER_URL })
  })

  test('VS Code installs the remote server through vscode.dev, which hands off to the editor', () => {
    const url = new URL(install('vscode').href)
    expect(url.origin + url.pathname).toBe('https://vscode.dev/redirect')
    const editorUri = url.searchParams.get('url')
    expect(editorUri.startsWith('vscode:mcp/install?')).toBe(true)
    expect(
      JSON.parse(
        decodeURIComponent(editorUri.slice('vscode:mcp/install?'.length))
      )
    ).toEqual({ name: 'microlink', type: 'http', url: MCP_SERVER_URL })
  })

  test('only the editor deeplinks are desktop-only', () => {
    expect(
      AGENT_CLIENTS.filter(client => client.install.desktopOnly).map(
        client => client.id
      )
    ).toEqual(['cursor', 'vscode'])
  })

  test('every client either copies or links, names it, and has a menu summary', () => {
    AGENT_CLIENTS.forEach(client => {
      const { href, copy, cta, copies } = client.install
      expect(Boolean(copy) !== Boolean(href), client.id).toBe(true)
      expect(href ? cta : copies, client.id).toBeTruthy()
      expect(client.summary, client.id).toBeTruthy()
      expect(client.path, client.id).toBe(`/integrations/${client.id}`)
    })
  })
})
