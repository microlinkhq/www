import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  ClientRow,
  ConnectMenu,
  GroupFooter,
  hideFailedLogo
} from '../../../../../../src/components/pages/home/hero/connect-menu'
import {
  CONNECT_GROUPS,
  TRIGGER_LOGOS,
  isExternal
} from '../../../../../../src/components/pages/home/hero/connect-options'
import {
  AGENT_SETUP_PROMPT,
  CODEX_INSTALL_COMMAND,
  MCP_CONFIG_JSON,
  MCP_INSTALL_COMMAND
} from '../../../../../../src/helpers/agent-setup'
import { renderMarkup } from '../../../../../utils/render-markup'

const groupOf = value => CONNECT_GROUPS.find(group => group.value === value)
const clientOf = (value, id) =>
  groupOf(value).clients.find(client => client.id === id)

describe('hero connect menu', () => {
  test('lists AI chats first, then coding agents', () => {
    expect(CONNECT_GROUPS.map(group => group.label)).toEqual([
      'AI Chat',
      'Coding agents'
    ])
    expect(groupOf('coding').clients.map(client => client.label)).toEqual([
      'Claude Code',
      'Codex',
      'Cursor'
    ])
    expect(groupOf('chat').clients.map(client => client.label)).toEqual([
      'Claude',
      'ChatGPT',
      'Grok Bot',
      'Muse'
    ])
  })

  test('terminal agents copy their documented MCP setup', () => {
    expect(clientOf('coding', 'claude-code').copy).toBe(MCP_INSTALL_COMMAND)
    expect(clientOf('coding', 'codex').copy).toBe(CODEX_INSTALL_COMMAND)
    expect(clientOf('coding', 'cursor').copy).toBe(MCP_CONFIG_JSON)
  })

  test('AI chats open a new chat prefilled with the setup prompt', () => {
    const claude = new URL(clientOf('chat', 'claude').href)
    const chatgpt = new URL(clientOf('chat', 'chatgpt').href)
    expect(claude.origin + claude.pathname).toBe('https://claude.ai/new')
    expect(chatgpt.origin + chatgpt.pathname).toBe('https://chatgpt.com/')
    expect(claude.searchParams.get('q')).toBe(AGENT_SETUP_PROMPT)
    expect(chatgpt.searchParams.get('q')).toBe(AGENT_SETUP_PROMPT)
    const muse = new URL(clientOf('chat', 'muse').href)
    expect(muse.origin + muse.pathname).toBe('https://muse.ai/')
    expect(muse.searchParams.get('prompt')).toBe(AGENT_SETUP_PROMPT)
  })

  test('Grok Bot copies the setup prompt, it has no Microlink listing to open', () => {
    const grok = clientOf('chat', 'grok-bot')
    expect(grok.href).toBeUndefined()
    expect(grok.copy).toBe(AGENT_SETUP_PROMPT)
  })

  test('footers copy the agent prompt or link to the MCP docs', () => {
    expect(groupOf('coding').footer.copy).toBe(AGENT_SETUP_PROMPT)
    expect(AGENT_SETUP_PROMPT).toContain(MCP_CONFIG_JSON)
    expect(groupOf('chat').footer.href).toBe('/docs/api/getting-started/mcp')
    expect(isExternal(groupOf('chat').footer.href)).toBe(false)
  })

  test('every row either copies or links, never both', () => {
    CONNECT_GROUPS.flatMap(group => group.clients).forEach(client => {
      expect(Boolean(client.copy) !== Boolean(client.href)).toBe(true)
      expect(client.description).toBeTruthy()
    })
  })

  test('https and http open off-site, a site path does not', () => {
    expect(isExternal('https://claude.ai/new')).toBe(true)
    expect(isExternal('http://example.com/setup')).toBe(true)
    expect(isExternal('/docs/api/getting-started/mcp')).toBe(false)
  })

  test('a chat row opens off-site and a copy row is a button', () => {
    const claude = renderMarkup(
      <ClientRow
        client={clientOf('chat', 'claude')}
        copied={null}
        copy={() => {}}
      />
    )
    expect(claude).toContain('target="_blank"')
    expect(claude).toContain('rel="noopener noreferrer"')
    expect(claude).toContain('href="https://claude.ai/new?q=')

    const grok = renderMarkup(
      <ClientRow
        client={clientOf('chat', 'grok-bot')}
        copied={null}
        copy={() => {}}
      />
    )
    expect(grok).toContain('<button')
    expect(grok).not.toContain('href=')
  })

  test('the docs footer stays on this site', () => {
    const docs = renderMarkup(
      <GroupFooter
        footer={groupOf('chat').footer}
        copied={null}
        copy={() => {}}
      />
    )
    expect(docs).toContain('href="/docs/api/getting-started/mcp"')
    expect(docs).not.toContain('target="_blank"')
  })

  test('a logo that fails to load is hidden', () => {
    const img = { dataset: {} }
    hideFailedLogo({ currentTarget: img })
    expect(img.dataset.failed).toBe('true')
    const chrome = fs.readFileSync(
      path.join(
        process.cwd(),
        'src/components/pages/home/hero/connect-menu-chrome.js'
      ),
      'utf8'
    )
    expect(chrome).toContain("&[data-failed='true']")
    expect(chrome).toContain('visibility: hidden')
  })

  test('renders a closed disclosure with the trigger logos', () => {
    const html = renderMarkup(<ConnectMenu />)
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Connect Microlink')
    expect(html).not.toContain('role="dialog"')
    expect(html.match(/<img /g)).toHaveLength(TRIGGER_LOGOS.length)
  })
})
