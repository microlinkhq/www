import { describe, expect, test } from 'vitest'

import { AGENT_CLIENTS, clientById } from '../../../src/helpers/agent-clients'
import { blockText } from '../../../src/helpers/agent-copy'
import { MCP_SERVER_URL } from '../../../src/helpers/agent-setup'

const agentText = id => clientById(id).agent.map(blockText).join(' ')

describe('agent client setup steps', () => {
  test('a Claude agent replies with the Add custom connector link prefilled with the Microlink server', () => {
    const [link] = agentText('claude').match(/https:\/\/claude\.ai\/\S+/)
    const url = new URL(link)
    expect(url.origin + url.pathname).toBe(
      'https://claude.ai/customize/connectors'
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      modal: 'add-custom-connector',
      connectorName: 'Microlink',
      connectorUrl: MCP_SERVER_URL
    })
  })

  test('chat apps cannot add a connector to themselves, so their agent hands over the URL', () => {
    ;['claude', 'chatgpt', 'grok'].forEach(id => {
      expect(agentText(id), id).toMatch(
        /you cannot add a connector to yourself\./i
      )
    })
    ;['chatgpt', 'grok'].forEach(id => {
      expect(clientById(id).agent, id).toContainEqual({ code: MCP_SERVER_URL })
    })
  })

  test('the Claude page also serves Claude Code, which runs the command itself', () => {
    expect(agentText('claude')).toContain(
      'If you can run shell commands (you are Claude Code), run claude mcp add --scope user --transport http microlink https://mcp.microlink.io'
    )
    expect(agentText('claude').indexOf('claude mcp add')).toBeLessThan(
      agentText('claude').indexOf('https://claude.ai/customize/connectors')
    )
  })

  test('coding agents run the one command that adds the remote server', () => {
    expect(agentText('claude-code')).toContain(
      'claude mcp add --scope user --transport http microlink https://mcp.microlink.io'
    )
    expect(agentText('codex')).toContain(
      'codex mcp add microlink --url https://mcp.microlink.io'
    )
    expect(agentText('gemini-cli')).toContain(
      'gemini mcp add --scope user --transport http microlink https://mcp.microlink.io'
    )
    expect(agentText('vscode')).toContain(
      `code --add-mcp '{"name":"microlink","type":"http","url":"${MCP_SERVER_URL}"}'`
    )
  })

  test('a Cursor agent merges the server into mcp.json instead of replacing the file', () => {
    expect(agentText('cursor')).toContain('~/.cursor/mcp.json')
    expect(agentText('cursor')).toContain('merging it into the existing')
    expect(agentText('cursor')).toContain(
      `{"mcpServers":{"microlink":{"url":"${MCP_SERVER_URL}"}}}`
    )
  })

  test('every client has agent steps, a menu summary and a page, and never asks for an API key', () => {
    AGENT_CLIENTS.forEach(client => {
      expect(client.agent.length, client.id).toBeGreaterThan(0)
      expect(client.summary, client.id).toBeTruthy()
      expect(client.path, client.id).toBe(`/integrations/${client.id}`)
      expect(agentText(client.id), client.id).not.toMatch(
        /npx|api key|MICROLINK_API_KEY/i
      )
    })
  })
})
