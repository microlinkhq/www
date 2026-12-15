import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import { agentCopy, blockText } from '../../../src/helpers/agent-copy'
import { AGENT_CLIENTS, clientById } from '../../../src/helpers/agent-clients'
import {
  BEFORE_CONNECTING,
  CAPABILITIES,
  DATA_ACCESS,
  LISTING_INTRO
} from '../../../src/helpers/mcp-listing'

const URL_OF = id => `https://microlink.io/integrations/${id}`
const PARAGRAPH = '\n\n'
const isCode = block => Boolean(block.code)

const copyFor = client =>
  agentCopy({ clients: [client], url: URL_OF(client.id) })

const SETUP_START = '\n\n1. '
const VERIFY_START = '\n\n2. Check it'

const setupBlocksOf = copy =>
  copy
    .slice(
      copy.indexOf(SETUP_START) + SETUP_START.length,
      copy.indexOf(VERIFY_START)
    )
    .split(PARAGRAPH)

const notesBlock = client =>
  client.notes.length ? [client.notes.join(' ').replace(/\*\*/g, '')] : []

describe('agent copy', () => {
  test.each(AGENT_CLIENTS)(
    '$label: says where the agent is and carries the directory listing',
    client => {
      const copy = copyFor(client)
      expect(copy.startsWith(`You are reading ${URL_OF(client.id)}.\n\n`)).toBe(
        true
      )
      expect(copy).toContain(
        `Microlink lets agents use the web. ${LISTING_INTRO}`
      )
      CAPABILITIES.forEach(({ name, text }) =>
        expect(copy).toContain(`- ${name}: ${text}`)
      )
      DATA_ACCESS.forEach(sentence => expect(copy).toContain(`- ${sentence}`))
      expect(copy).toContain(`What the person needs: ${BEFORE_CONNECTING}`)
      expect(copy).toContain(
        '- MCP endpoint: https://mcp.microlink.io (Streamable HTTP, OAuth)'
      )
    }
  )

  test.each(AGENT_CLIENTS)(
    '$label: each setup block is its own paragraph, commands on their own line, then verify',
    client => {
      const copy = copyFor(client)
      const blocks = setupBlocksOf(copy)
      expect(blocks).toEqual([
        ...client.agent.map(blockText),
        ...notesBlock(client)
      ])
      client.agent.filter(isCode).forEach(({ code }) => {
        expect(blocks).toContain(code)
        expect(code).not.toMatch(/`/)
      })
      expect(copy).not.toContain('**')
      expect(copy).not.toContain('Any other MCP client')
      expect(copy).toContain(
        '\n\n2. Check it: call `microlink_screenshot` on https://microlink.io.'
      )
      expect(copy).toContain(
        '\n\n3. Tell the person Microlink is ready and suggest a first request, such as "Take a screenshot of https://microlink.io".'
      )
      expect(copy).toContain('Do not carry on as if the tools were there.')
      expect(copy).toContain('never enter their credentials for them')
      expect(copy).not.toMatch(/npx|MICROLINK_API_KEY|your-api-key/)
    }
  )

  test('every client puts its command or URL in a block of its own', () => {
    AGENT_CLIENTS.forEach(client => {
      expect(client.agent.some(isCode), client.id).toBe(true)
    })
  })

  test('the hub copy lists every client and a fallback for any other', () => {
    const copy = agentCopy({
      clients: AGENT_CLIENTS,
      url: 'https://microlink.io/integrations'
    })
    AGENT_CLIENTS.forEach(client =>
      expect(copy).toContain(`\n- ${client.label}: `)
    )
    expect(copy).toContain(
      '\n- Any other MCP client: add https://mcp.microlink.io'
    )
    expect(copy).toContain(
      'Run: codex mcp add microlink --url https://mcp.microlink.io'
    )
  })

  test('the Claude copy keeps the agreed layout, word for word', () => {
    const expected = fs
      .readFileSync(
        path.join(__dirname, 'fixtures', 'agent-copy-claude.txt'),
        'utf8'
      )
      .trimEnd()
    expect(copyFor(clientById('claude'))).toBe(expected)
  })
})
