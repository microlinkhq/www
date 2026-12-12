import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  AGENT_CLIENTS,
  ConnectMenu,
  SETUP_FOR_AGENTS
} from '../../../../../../src/components/pages/home/hero/connect-menu'
import {
  AGENT_SETUP_PROMPT,
  CODEX_INSTALL_COMMAND,
  MCP_CONFIG_JSON,
  MCP_INSTALL_COMMAND
} from '../../../../../../src/helpers/agent-setup'
import { renderMarkup } from '../../../../../utils/render-markup'

const copyOf = id => AGENT_CLIENTS.find(client => client.id === id).copy

describe('hero connect menu', () => {
  test('lists ChatGPT, Claude and Cursor, in that order', () => {
    expect(AGENT_CLIENTS.map(client => client.label)).toEqual([
      'ChatGPT',
      'Claude',
      'Cursor'
    ])
  })

  test('each client copies its documented MCP setup', () => {
    expect(copyOf('chatgpt')).toBe(CODEX_INSTALL_COMMAND)
    expect(copyOf('claude')).toBe(MCP_INSTALL_COMMAND)
    expect(copyOf('cursor')).toBe(MCP_CONFIG_JSON)
    expect(JSON.parse(MCP_CONFIG_JSON).mcpServers.microlink).toEqual({
      command: 'npx',
      args: ['-y', '@microlink/mcp']
    })
  })

  test('setup for agents copies a self-contained install prompt', () => {
    expect(SETUP_FOR_AGENTS.copy).toBe(AGENT_SETUP_PROMPT)
    expect(AGENT_SETUP_PROMPT).toContain(MCP_CONFIG_JSON)
    expect(AGENT_SETUP_PROMPT).toContain('dashboard.microlink.io/signup')
  })

  test('renders a closed menu button with the client logos', () => {
    const html = renderMarkup(<ConnectMenu />)
    expect(html).toContain('aria-haspopup="menu"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Connect Microlink')
    expect(html).not.toContain('role="menu"')
    expect(html.match(/<img /g)).toHaveLength(AGENT_CLIENTS.length)
  })
})
