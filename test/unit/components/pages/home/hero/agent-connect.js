import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  AGENT_METHODS,
  AgentConnect
} from '../../../../../../src/components/pages/home/hero/agent-connect'
import {
  MCP_INSTALL_COMMAND,
  SKILL_INSTALL_COMMAND
} from '../../../../../../src/helpers/agent-setup'
import { INSTALL_COMMAND } from '../../../../../../src/helpers/install-command'
import { renderMarkup } from '../../../../../utils/render-markup'

const D = {
  vertical: 'screenshot',
  label: 'Screenshot',
  fullUrl: 'https://example.com'
}

const commandOf = value =>
  AGENT_METHODS.find(option => option.value === value).command(D)

describe('hero agent connect', () => {
  test('offers prompt, MCP, CLI and skill, in that order', () => {
    expect(AGENT_METHODS.map(option => option.value)).toEqual([
      'prompt',
      'mcp',
      'cli',
      'skill'
    ])
  })

  test('the prompt follows the product and URL in the composer', () => {
    const prompt = commandOf('prompt')
    expect(prompt).toContain('capture a screenshot of https://example.com')
    expect(prompt).toContain('Microlink MCP server')
  })

  test('setup commands come from the shared helpers', () => {
    expect(commandOf('mcp')).toBe(MCP_INSTALL_COMMAND)
    expect(commandOf('cli')).toBe(INSTALL_COMMAND)
    expect(commandOf('skill')).toBe(SKILL_INSTALL_COMMAND)
    expect(SKILL_INSTALL_COMMAND).toContain('--skill microlink-api')
  })

  test('renders an anchored section with a labelled tablist and panel', () => {
    const html = renderMarkup(<AgentConnect D={D} />)
    expect(html).toContain('id="connect-agent"')
    expect(html).toContain('role="tablist"')
    expect(html).toContain('aria-label="Ways to connect your agent"')
    expect(html).toContain('id="hero-agent-panel-prompt"')
    expect(html).toContain('aria-selected="true"')
    expect(html).toContain('aria-label="Copy Prompt for the Screenshot API"')
  })

  test('shows only the first line of the prompt, the copy carries all of it', () => {
    const html = renderMarkup(<AgentConnect D={D} />)
    expect(commandOf('prompt')).toContain('\n')
    expect(html).not.toContain('integrations/mcp</code>')
  })
})
